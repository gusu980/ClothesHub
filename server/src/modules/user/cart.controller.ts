import Koa from 'koa';
import { UserCartService } from './cart.service';
import { ok } from '../../common/response';
import { BusinessError } from '../../common/errors';

const service = new UserCartService();

/** 用户-购物车控制器 */
export class UserCartController {
  /** GET /api/user/cart */
  list: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const items = await service.list(userId);
    ctx.body = ok(items);
  };

  /** POST /api/user/cart */
  add: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const body = ctx.request.body as { productId: number; skuId: number; quantity?: number };
    if (!body.productId || !body.skuId) {
      throw new BusinessError('商品ID和SKU ID为必填项', 400);
    }
    const item = await service.add(userId, body);
    ctx.body = ok(item, '已加入购物车');
  };

  /** PUT /api/user/cart/:id */
  update: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { id } = ctx.params;
    const body = ctx.request.body as { quantity?: number; checked?: number };
    const item = await service.update(userId, parseInt(id, 10), body);
    ctx.body = ok(item);
  };

  /** DELETE /api/user/cart/:id */
  remove: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { id } = ctx.params;
    await service.remove(userId, parseInt(id, 10));
    ctx.body = ok(null, '已从购物车移除');
  };
}
