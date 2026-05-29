import Koa from 'koa';
import { BusinessError } from '../common/errors';

/** 多租户中间件
 *  - 仅对 /api/merchant 路由生效
 *  - 从 ctx.state.user.tenantId 读取，注入 ctx.state.tenantId
 *  - 如果 tenantId 不存在返回 403
 */
export const tenantMiddleware: Koa.Middleware = async (ctx, next) => {
  const user = ctx.state.user;

  if (!user) {
    throw new BusinessError('请先登录', 401);
  }

  const tenantId = user.tenantId;
  if (!tenantId) {
    throw new BusinessError('当前账号未关联商家，无权访问', 403);
  }

  ctx.state.tenantId = tenantId;
  await next();
};
