import Koa from 'koa';
import { prisma } from '../../config';
import { compare, hash } from '../../utils/password';
import { sign } from '../../utils/jwt';
import { ok } from '../../common/response';
import { BusinessError } from '../../common/errors';
import { DEFAULT_TRYON_CREDITS } from '../../common/constants';

/** 验证码存储（生产环境应使用 Redis） */
const verifyCodeStore = new Map<string, { code: string; expiresAt: number }>();

/** 用户认证控制器 */
export class UserAuthController {
  /** POST /api/user/auth/register */
  register: Koa.Middleware = async (ctx) => {
    const { phone, password, nickname } = ctx.request.body as {
      phone: string;
      password: string;
      nickname?: string;
    };

    if (!phone || !password) {
      throw new BusinessError('手机号和密码不能为空', 400);
    }
    if (password.length < 6) {
      throw new BusinessError('密码长度不能少于6位', 400);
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

    // 简单实现：生成6位随机验证码
    const code = String(Math.floor(100000 + Math.random() * 900000));

    // 存储验证码（生产环境应使用 Redis）
    verifyCodeStore.set(phone, {
      code,
      expiresAt: Date.now() + 5 * 60 * 1000, // 5分钟过期
    });

    ctx.body = ok({ phone }, '验证码已发送');
  };
}
