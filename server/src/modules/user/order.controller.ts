import Koa from 'koa';
import { UserOrderService } from './order.service';
import { ok, list } from '../../common/response';
import { parsePagination } from '../../utils/pagination';
import { BusinessError } from '../../common/errors';
import { prisma } from '../../config';
import { isPayConfigured, createPrepay, verifyOrderPaid } from '../../common/wechatPay';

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

  /**
   * PUT /api/user/orders/:id/pay
   *
   * 已配置商户号 → 返回微信支付五参数（timeStamp/nonceStr/package/signType/paySign），
   *   此时**不**变更订单状态；前端调起wx.requestPayment 成功后回调 confirm-pay。
   * 未配置商户号 → 仅开发环境降级为模拟支付；生产环境直接拒绝（防止绕过真实支付）。
   */
  pay: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { id } = ctx.params;
    const body = ctx.request.body as { payMethod: string };
    if (!body.payMethod) {
      throw new BusinessError('请选择支付方式', 400);
    }
    const orderId = parseInt(id, 10);

    // 真实支付：统一下单，返回调起参数
    if (isPayConfigured()) {
      if (body.payMethod !== 'wechat') {
        throw new BusinessError('当前仅支持微信支付', 400);
      }
      const [order, user] = await Promise.all([
        service.detail(userId, orderId),
        prisma.user.findUnique({ where: { id: userId }, select: { openid: true } }),
      ]);
      if (!order) {
        throw new BusinessError('订单不存在', 404);
      }
      if (!user?.openid) {
        throw new BusinessError('未获取到微信身份，请重新登录', 400);
      }

      const payParams = await createPrepay({
        openid: user.openid,
        orderNo: order.orderNo,
        // finalAmount 为元，转分并向上取整到分
        totalFee: Math.round(Number(order.finalAmount) * 100),
        description: `ClothesHub 订单${order.orderNo}`,
        clientIp: ctx.ip || '',
      });

      ctx.body = ok({ mode: 'prepay', payParams }, '下单成功，请完成支付');
      return;
    }

    // 未配置商户号：仅开发环境允许模拟支付
    if (process.env.NODE_ENV === 'production') {
      throw new BusinessError('服务端未配置微信支付，暂无法完成支付，请联系客服', 500);
    }
    const order = await service.pay(userId, orderId, body.payMethod === 'wechat' ? 'mock' : body.payMethod);
    ctx.body = ok({ mode: 'mock', order }, '支付成功（模拟）');
  };

  /**
   * PUT /api/user/orders/:id/confirm-pay
   * 前端 wx.requestPayment 成功后调用：服务端向微信查单核验后再置为已支付
   * （不信任前端结果，防止伪造支付成功）
   */
  confirmPay: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const orderId = parseInt(ctx.params.id, 10);

    const order = await service.detail(userId, orderId);
    if (!order) {
      throw new BusinessError('订单不存在', 404);
    }
    // 幂等：已是已支付直接返回
    if (order.status !== 'pending') {
      ctx.body = ok(order, '订单状态已更新');
      return;
    }

    if (isPayConfigured()) {
      const paid = await verifyOrderPaid(order.orderNo);
      if (!paid) {
        throw new BusinessError('微信侧未确认到账，请稍后重试', 400);
      }
      const updated = await service.pay(userId, orderId, 'wechat');
      ctx.body = ok(updated, '支付成功');
      return;
    }

    // 未配置商户号：仅开发环境允许模拟确认支付
    if (process.env.NODE_ENV === 'production') {
      throw new BusinessError('服务端未配置微信支付，暂无法完成支付，请联系客服', 500);
    }
    const updated = await service.pay(userId, orderId, 'mock');
    ctx.body = ok(updated, '支付成功');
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
