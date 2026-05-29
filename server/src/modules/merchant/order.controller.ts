import Koa from 'koa';
import { MerchantOrderService } from './order.service';
import { ok, list } from '../../common/response';
import { parsePagination } from '../../utils/pagination';
import { BusinessError } from '../../common/errors';

const service = new MerchantOrderService();

/** 商家-订单管理控制器 */
export class MerchantOrderController {
  /** GET /api/merchant/orders */
  list: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { page, pageSize, skip, take } = parsePagination(ctx.query);
    const { status } = ctx.query as { status?: string };

    const [items, total] = await service.list(tenantId, status, skip, take);
    ctx.body = list(items, total, page, pageSize);
  };

  /** GET /api/merchant/orders/:id */
  detail: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    const order = await service.detail(tenantId, parseInt(id, 10));
    if (!order) {
      throw new BusinessError('订单不存在', 404);
    }
    ctx.body = ok(order);
  };

  /** POST /api/merchant/orders/:id/ship */
  ship: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    const body = ctx.request.body as { shipNo: string; shipCompany: string };
    if (!body.shipNo) {
      throw new BusinessError('物流单号不能为空', 400);
    }
    const order = await service.ship(tenantId, parseInt(id, 10), body);
    ctx.body = ok(order, '发货成功');
  };

  /** POST /api/merchant/orders/:id/refund/approve */
  approveRefund: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    const result = await service.approveRefund(tenantId, parseInt(id, 10));
    ctx.body = ok(result, '退款已同意');
  };

  /** POST /api/merchant/orders/:id/refund/reject */
  rejectRefund: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    const { rejectReason } = ctx.request.body as { rejectReason?: string };
    const result = await service.rejectRefund(tenantId, parseInt(id, 10), rejectReason);
    ctx.body = ok(result, '退款已驳回');
  };
}
