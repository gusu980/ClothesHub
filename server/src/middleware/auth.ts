import Koa from 'koa';
import jwt from 'koa-jwt';
import { env } from '../config/env';
import { BusinessError } from '../common/errors';

/** JWT 校验中间件
 *  - 排除登录路由
 *  - 将 decoded token 挂载到 ctx.state.user
 *  - 处理 Token 过期/无效错误，返回 401
 */
export const authMiddleware = jwt({
  secret: env.JWT_SECRET,
  passthrough: true,
});

/** 自定义 JWT 错误处理
 *  koa-jwt 在 passthrough=true 时不会自动抛错，
 *  需要手动检查 ctx.state.user
 */
export const requireAuth: Koa.Middleware = async (ctx, next) => {
  if (!ctx.state.user) {
    throw new BusinessError('请先登录', 401);
  }
  await next();
};

/** 角色校验中间件工厂 */
export const requireRole = (...roles: string[]): Koa.Middleware => {
  return async (ctx, next) => {
    if (!ctx.state.user) {
      throw new BusinessError('请先登录', 401);
    }
    const userRole = ctx.state.user.role as string;
    if (!roles.includes(userRole)) {
      throw new BusinessError('无权限访问', 403);
    }
    await next();
  };
};
