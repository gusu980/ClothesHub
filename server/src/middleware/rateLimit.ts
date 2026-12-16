import Koa from 'koa';
import { BusinessError } from '../common/errors';

/**
 * 登录/发码接口暴力破解限流（进程内内存计数）
 *
 * 策略：
 *  - 仅拦截敏感路径：各端 /auth/login、/auth/wechat-login、/auth/send-code
 *  - 窗口 15 分钟，同 IP+路径 最多 10 次【失败】尝试
 *  - 登录成功（响应 2xx 且非 4xx）时清零该桶——正常用户输错一两次密码
 *    后登录成功即恢复额度；攻击者无法用「故意输错」绕过（失败才计数）
 *  - 云托管多实例部署时各实例独立计数（攻击者需打满所有实例才有效，
 *    且前面通常还有网关层限流，此处为应用层兜底）
 *
 * 注意：与验证码限流（落库）不同，登录限流不落库——登录失败频率极高时
 * 写库会放大数据库压力，内存计数对单实例部署已足够。
 */

const WINDOW_MS = 15 * 60 * 1000; // 15 分钟窗口
const MAX_ATTEMPTS = 10; // 窗口内最大失败次数

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

/** 定期清理过期桶，防止内存无限增长（每 5 分钟） */
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}, 5 * 60 * 1000).unref();

/** 命中限流的路径（精确匹配） */
const SENSITIVE_PATHS = [
  '/api/admin/auth/login',
  '/api/merchant/auth/login',
  '/api/user/auth/login',
  '/api/user/auth/wechat-login',
  '/api/user/auth/send-code',
];

function isSensitive(pathname: string): boolean {
  return SENSITIVE_PATHS.includes(pathname);
}

export const loginRateLimit: Koa.Middleware = async (ctx, next) => {
  if (ctx.method !== 'POST' || !isSensitive(ctx.path)) {
    await next();
    return;
  }

  const ip =
    (ctx.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    ctx.request.ip ||
    'unknown';
  const key = `${ip}:${ctx.path}`;
  const now = Date.now();

  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + WINDOW_MS };
    buckets.set(key, bucket);
  }

  bucket.count += 1;
  if (bucket.count > MAX_ATTEMPTS) {
    const retryAfterMin = Math.ceil((bucket.resetAt - now) / 60000);
    throw new BusinessError(
      `尝试次数过多，请 ${retryAfterMin} 分钟后再试`,
      429,
    );
  }

  await next();

  // 登录成功（2xx）则清零失败计数，正常用户不受影响
  if (ctx.status >= 200 && ctx.status < 300) {
    buckets.delete(key);
  }
};