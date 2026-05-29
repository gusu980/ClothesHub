import Koa from 'koa';
import { UserOrderService } from './order.service';
import { ok, list } from '../../common/response';
import { parsePagination } from '../../utils/pagination';
import { BusinessError } from '../../common/errors';

const service = new UserOrderService();

/** 用户-订单控制器 */
export class UserOrderController {
  /** POST /api/user/orders */
  create: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const body = ctx.request.body as {
      addressId: number;
      couponId?: number;
      items: Array<{ productId: number; skuId: number; quantity: number }>;
      remark?: string;
    };
    if (!body.addressId) {
      throw new BusinessError('请选择收货地址', 400);
    }
    if (!body.items || body.items.length === 0) {
      throw new BusinessError('请选择商品', 400);
    }
    const order = await service.create(userId, body);
    ctx.body = ok(order, '下单成功');
  };

  /** GET /api/user/orders */
  list: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { page, pageSize, skip, take } = parsePagination(ctx.query);
    const { status } = ctx.query as { status?: string };

    const [items, total] = await service.list(userId, status, skip, take);
    ctx.body = list(items, total, page, pageSize);
  };

  /** GET /api/user/orders/:id */
  detail: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { id } = ctx.params;
    const order = await service.detail(userId, parseInt(id, 10));
    if (!order) {
      throw new BusinessError('订单不存在', 404);
    }
    ctx.body = ok(order);
  };

  /** PUT /api/user/orders/:id/pay */
  pay: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { id } = ctx.params;
    const body = ctx.request.body as { payMethod: string };
    if (!body.payMethod) {
      throw new BusinessError('请选择支付方式', 400);
    }
    const order = await service.pay(userId, parseInt(id, 10), body.payMethod);
    ctx.body = ok(order, '支付成功');
  };

  /** PUT /api/user/orders/:id/cancel */
  cancel: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { id } = ctx.params;
    const order = await service.cancel(userId, parseInt(id, 10));
    ctx.body = ok(order, '订单已取消');
  };

  /** PUT /api/user/orders/:id/confirm */
  confirm: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { id } = ctx.params;
    const order = await service.confirm(userId, parseInt(id, 10));
    ctx.body = ok(order, '已确认收货');
  };

  /** POST /api/user/orders/:id/refund */
  refund: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { id } = ctx.params;
    const body = ctx.request.body as { type: string; reason: string };
    if (!body.type || !body.reason) {
      throw new BusinessError('退款类型和原因为必填项', 400);
    }
    const refund = await service.refund(userId, parseInt(id, 10), body);
    ctx.body = ok(refund, '售后申请已提交');
  };
}
