import Koa from 'koa';
import { BusinessError } from '../common/errors';
import { err } from '../common/response';

/** 统一错误处理中间件
 *  - 捕获 BusinessError 和系统错误
 *  - 返回 {code, data, message} 格式
 */
export const errorMiddleware: Koa.Middleware = async (ctx, next) => {
  try {
    await next();
  } catch (e: unknown) {
    if (e instanceof BusinessError) {
      ctx.status = e.code >= 400 && e.code < 500 ? e.code : 400;
      ctx.body = err(e.message, e.code);
      return;
    }

    // JWT 相关错误
    const error = e as { name?: string; message?: string; status?: number };
    if (error.name === 'UnauthorizedError') {
      ctx.status = 401;
      ctx.body = err('Token 无效或已过期，请重新登录', 401);
      return;
    }

    // 其他系统错误
    console.error('[Server Error]', e);
    ctx.status = error.status || 500;
    ctx.body = err(error.message || '服务器内部错误', 500);
  }
};
