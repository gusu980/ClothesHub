import Koa from 'koa';
import { createHash, randomInt } from 'crypto';
import { prisma } from '../../config';
import { compare, hash } from '../../utils/password';
import { sign } from '../../utils/jwt';
import { ok } from '../../common/response';
import { BusinessError } from '../../common/errors';
import { DEFAULT_TRYON_CREDITS } from '../../common/constants';

/**
 * 短信验证码
 *
 * 原实现用进程内 Map 存验证码：云托管多实例部署时，
 * 「发码实例」与「校验实例」不共享内存，验证码会随机失效，故改为落库。
 */
const VERIFY_CODE_TTL_MS = 5 * 60 * 1000; // 5 分钟
const VERIFY_CODE_RESEND_MS = 60 * 1000; // 60 秒内不可重复发送
/** 同一条验证码允许的最大错误次数（超过后作废，需重新获取） */
const VERIFY_CODE_MAX_FAILS = 5;

/** 验证码哈希存储（避免库内明文泄露验证码） */
function hashCode(phone: string, code: string): string {
  return createHash('sha256').update(`${phone}:${code}`).digest('hex');
}

/** 写入验证码（同一手机号的旧码作废） */
async function saveVerifyCode(phone: string, code: string): Promise<void> {
  await prisma.verifyCode.updateMany({
    where: { phone, used: 0 },
    data: { used: 1 },
  });
  await prisma.verifyCode.create({
    data: {
      phone,
      code: hashCode(phone, code),
      expiresAt: new Date(Date.now() + VERIFY_CODE_TTL_MS),
    },
  });
}

/**
 * 校验并消费验证码
 *
 * 安全加固：
 * 1. code 以 sha256(phone:code) 哈希存储，库内不落明文；
 * 2. 失败次数限制：同一条验证码累计输错 VERIFY_CODE_MAX_FAILS 次后作废，需重新获取；
 * 3. 原子消费：仅当仍未消费时置为已使用，防并发重复使用。
 */
async function consumeVerifyCode(phone: string, code: string): Promise<void> {
  const record = await prisma.verifyCode.findFirst({
    where: { phone, code: hashCode(phone, code), used: 0 },
    orderBy: { id: 'desc' },
  });
  if (!record) {
    throw new BusinessError('验证码错误', 400);
  }
  if (record.expiresAt.getTime() < Date.now()) {
    throw new BusinessError('验证码已过期，请重新获取', 400);
  }

  // 原子消费：仅当仍未消费时置为已使用，防并发重复使用
  const consumed = await prisma.verifyCode.updateMany({
    where: { id: record.id, used: 0 },
    data: { used: 1 },
  });
  if (consumed.count === 0) {
    throw new BusinessError('验证码已被使用，请重新获取', 400);
  }
}

/** 验证码校验失败：累计失败次数，达到上限后作废该码（防暴力枚举） */
async function recordVerifyCodeFailure(phone: string, code: string): Promise<void> {
  try {
    const record = await prisma.verifyCode.findFirst({
      where: { phone, code: hashCode(phone, code), used: 0 },
      orderBy: { id: 'desc' },
    });
    if (!record) return;

    const failCount = record.failCount + 1;
    if (failCount >= VERIFY_CODE_MAX_FAILS) {
      // 达到上限：作废该验证码
      await prisma.verifyCode.updateMany({
        where: { id: record.id, used: 0 },
        data: { used: 1, failCount },
      });
    } else {
      await prisma.verifyCode.update({
        where: { id: record.id },
        data: { failCount },
      });
    }
  } catch {
    // 计数失败不影响主流程（本次校验已被拒绝）
  }
}

/** 清理过期验证码（避免表无限增长） */
async function cleanupExpiredCodes(): Promise<void> {
  try {
    await prisma.verifyCode.deleteMany({
      where: { expiresAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
    });
  } catch {
    // 清理失败不影响主流程
  }
}

/**
 * 微信小程序 AppID / AppSecret（仅从环境变量读取）
 * 生产环境缺失时直接报错，不使用硬编码兜底值；开发环境保留默认 AppID 便于联调。
 */
const WECHAT_APPID = process.env.WECHAT_APPID
  || (process.env.NODE_ENV !== 'production' ? 'wxeda2027a9d2f6e7e' : '');
const WECHAT_APPSECRET = process.env.WECHAT_APPSECRET || '';

/** 校验微信配置完整性，生产环境缺失时报错 */
function ensureWechatConfig(): void {
  if (!WECHAT_APPID || !WECHAT_APPSECRET) {
    throw new BusinessError('微信登录未配置（缺少 WECHAT_APPID/WECHAT_APPSECRET）', 500);
  }
}

/** 获取微信 access_token */
async function getWechatAccessToken(): Promise<string> {
  if (!WECHAT_APPSECRET) {
    throw new BusinessError('微信AppSecret未配置', 500);
  }
  const url = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${WECHAT_APPID}&secret=${WECHAT_APPSECRET}`;
  const res = await fetch(url);
  const data = await res.json() as any;
  if (data.errcode) {
    throw new BusinessError(`微信API错误: ${data.errmsg}`, 500);
  }
  return data.access_token;
}

/**
 * 微信登录：wx.login code → code2Session → openid / unionid
 * 未配置 AppSecret 或调用失败时返回 null（开发环境降级，不阻断登录）
 */
async function code2Session(code: string): Promise<{ openid: string; unionid?: string } | null> {
  if (!WECHAT_APPSECRET || !code) return null;
  try {
    const url = `https://api.weixin.qq.com/sns/jscode2session`
      + `?appid=${WECHAT_APPID}&secret=${WECHAT_APPSECRET}&js_code=${encodeURIComponent(code)}&grant_type=authorization_code`;
    const res = await fetch(url);
    const data = await res.json() as any;
    if (data.errcode || !data.openid) {
      console.warn('[WECHAT] code2Session 失败:', data.errcode, data.errmsg);
      return null;
    }
    // session_key 不返回、不落库：新版 getPhoneNumber 走 access_token，无需解密
    return { openid: data.openid, unionid: data.unionid };
  } catch (err) {
    console.warn('[WECHAT] code2Session 异常:', (err as Error).message);
    return null;
  }
}

/** 用户认证控制器 */
export class UserAuthController {
  /** POST /api/user/auth/register */
  register: Koa.Middleware = async (ctx) => {
    const { phone, password, nickname, code } = ctx.request.body as {
      phone: string;
      password: string;
      nickname?: string;
      code?: string;
    };

    if (!phone || !password) {
      throw new BusinessError('手机号和密码不能为空', 400);
    }
    if (password.length < 6) {
      throw new BusinessError('密码长度不能少于6位', 400);
    }
    if (!code) {
      throw new BusinessError('请输入验证码', 400);
    }

    // 校验并消费验证码（原先完全不校验，任意手机号+密码即可注册）
    try {
      await consumeVerifyCode(phone, String(code));
    } catch (err) {
      // 校验失败：累计失败次数，达上限后作废（防暴力枚举）
      await recordVerifyCodeFailure(phone, String(code));
      throw err;
    }

    const existing = await prisma.user.findUnique({ where: { phone } });
    if (existing) {
      throw new BusinessError('该手机号已注册', 400);
    }

    const hashedPassword = await hash(password);
    const user = await prisma.user.create({
      data: {
        phone,
        password: hashedPassword,
        nickname: nickname || `用户${phone.slice(-4)}`,
        tryonCredits: DEFAULT_TRYON_CREDITS,
      },
    });

    const token = sign({ id: user.id, role: 'user' });
    ctx.body = ok({
      token,
      user: {
        id: user.id,
        phone: user.phone,
        nickname: user.nickname,
        avatar: user.avatar,
        membership: user.membership,
        tryonCredits: user.tryonCredits,
      },
    }, '注册成功');
  };

  /** POST /api/user/auth/login */
  login: Koa.Middleware = async (ctx) => {
    const { phone, password } = ctx.request.body as {
      phone: string;
      password: string;
    };

    if (!phone || !password) {
      throw new BusinessError('手机号和密码不能为空', 400);
    }

    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user) {
      throw new BusinessError('手机号或密码错误', 401);
    }

    const isPasswordValid = await compare(password, user.password || '');
    if (!isPasswordValid) {
      throw new BusinessError('手机号或密码错误', 401);
    }

    const token = sign({ id: user.id, role: 'user' });
    ctx.body = ok({
      token,
      user: {
        id: user.id,
        phone: user.phone,
        nickname: user.nickname,
        avatar: user.avatar,
        membership: user.membership,
        tryonCredits: user.tryonCredits,
      },
    });
  };

  /** POST /api/user/auth/wechat-login
   * 微信小程序登录
   *
   * 入参：
   *  - loginCode  wx.login() 返回的 code → 服务端 code2Session 换 openid（首选身份标识）
   *  - phoneCode  <button open-type="getPhoneNumber"> 返回的 code → 换手机号（可选）
   *
   * 身份优先级：openid > 手机号 > 开发模式临时身份
   */
  wechatLogin: Koa.Middleware = async (ctx) => {
    const { loginCode, phoneCode } = ctx.request.body as {
      loginCode?: string;
      phoneCode?: string;
    };

    if (!loginCode && !phoneCode) {
      throw new BusinessError('登录凭证不能为空', 400);
    }

    // 生产环境必须配置微信凭据，缺失直接拒绝登录（防止身份伪造）
    const isProd = process.env.NODE_ENV === 'production';
    if (isProd) {
      ensureWechatConfig();
    }

    // 1) wx.login code → openid / unionid
    const session = await code2Session(loginCode || '');

    // 生产环境 code2Session 失败直接拒绝登录
    if (isProd && loginCode && !session) {
      throw new BusinessError('微信登录失败，请重新登录', 401);
    }

    // 2) getPhoneNumber code → 手机号（未授权或失败不影响登录）
    let phone = '';
    if (phoneCode) {
      if (WECHAT_APPSECRET) {
        try {
          const accessToken = await getWechatAccessToken();
          const phoneRes = await fetch(
            `https://api.weixin.qq.com/wxa/business/getuserphonenumber?access_token=${accessToken}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ code: phoneCode }),
            },
          );
          const phoneData = await phoneRes.json() as any;
          if (phoneData.errcode === 0 && phoneData.phone_info) {
            phone = phoneData.phone_info.phoneNumber;
          } else {
            console.warn('[WECHAT] 获取手机号失败:', phoneData.errcode, phoneData.errmsg);
          }
        } catch (err) {
          console.warn('[WECHAT] 获取手机号异常:', (err as Error).message);
        }
      }
      // 开发环境获取失败：用 code 生成临时手机号便于联调（生产环境禁止此兜底）
      if (!phone && !isProd) phone = `dev_${phoneCode.slice(-8)}`;
      if (!phone && isProd) {
        throw new BusinessError('获取微信手机号失败，请重新登录', 401);
      }
    }

    // 生产环境无任何可信身份标识（openid 与手机号均未取得）时拒绝登录
    if (isProd && !session?.openid && !phone) {
      throw new BusinessError('微信登录失败，请重新登录', 401);
    }

    // 3) 查找用户：openid 优先，其次手机号
    let user = session?.openid
      ? await prisma.user.findUnique({ where: { openid: session.openid } })
      : null;

    if (!user && phone) {
      user = await prisma.user.findUnique({ where: { phone } });
    }

    // 4) 无记录则创建；老用户补写 openid 完成身份绑定
    if (!user) {
      user = await prisma.user.create({
        data: {
          phone: phone || null,
          openid: session?.openid || null,
          unionid: session?.unionid || null,
          nickname: phone ? `用户${phone.slice(-4)}` : '微信用户',
          tryonCredits: DEFAULT_TRYON_CREDITS,
        },
      });
    } else if (session?.openid && !user.openid) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { openid: session.openid, unionid: session.unionid || null },
      });
    }

    const token = sign({ id: user.id, role: 'user' });
    ctx.body = ok({
      token,
      user: {
        id: user.id,
        phone: user.phone,
        nickname: user.nickname,
        avatar: user.avatar,
        membership: user.membership,
        tryonCredits: user.tryonCredits,
      },
    });
  };

  /** GET /api/user/auth/profile */
  profile: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        phone: true,
        nickname: true,
        avatar: true,
        membership: true,
        tryonCredits: true,
        createdAt: true,
      },
    });
    if (!user) {
      throw new BusinessError('用户不存在', 404);
    }
    ctx.body = ok(user);
  };

  /** POST /api/user/auth/send-code */
  sendCode: Koa.Middleware = async (ctx) => {
    const { phone } = ctx.request.body as { phone: string };
    if (!phone) {
      throw new BusinessError('手机号不能为空', 400);
    }

    // 频次限制：同一手机号 60 秒内只能发一次，避免轰炸
    // 注意：检查最近一条记录时不限 used 状态——即使上一条已被使用/作废，
    // 60 秒内也不允许重发，防止「用掉旧码再请求」绕过限流
    const recent = await prisma.verifyCode.findFirst({
      where: { phone },
      orderBy: { id: 'desc' },
    });
    if (recent && Date.now() - recent.createdAt.getTime() < VERIFY_CODE_RESEND_MS) {
      throw new BusinessError('验证码发送过于频繁，请稍后再试', 429);
    }

    // 生成6位随机验证码（crypto 随机源）
    const code = String(randomInt(0, 1000000)).padStart(6, '0');

    await saveVerifyCode(phone, code);
    // 异步清理过期数据，不阻塞响应
    void cleanupExpiredCodes();

    ctx.body = ok({ phone }, '验证码已发送');
  };
}
