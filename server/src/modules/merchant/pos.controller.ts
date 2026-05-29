import Koa from 'koa';
import { MerchantPOSService } from './pos.service';
import { ok, list } from '../../common/response';
import { parsePagination } from '../../utils/pagination';
import { BusinessError } from '../../common/errors';

const service = new MerchantPOSService();

/** 商家-POS 收银控制器 */
export class MerchantPOSController {
  /** POST /api/merchant/pos/scan */
  scan: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { plateCode } = ctx.request.body as { plateCode: string };
    if (!plateCode) {
      throw new BusinessError('号码牌编码不能为空', 400);
    }
    const plateInfo = await service.scan(tenantId, plateCode);
    ctx.body = ok(plateInfo);
  };

  /** POST /api/merchant/pos/checkout */
  checkout: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const body = ctx.request.body as {
      items: Array<{
        plateId?: number;
        productId: number;
        skuId: number;
        quantity: number;
      }>;
      payMethod: string;
      discountAmount?: number;
    };
    if (!body.items || body.items.length === 0) {
      throw new BusinessError('收银商品不能为空', 400);
    }
    if (!body.payMethod) {
      throw new BusinessError('支付方式不能为空', 400);
    }
    const order = await service.checkout(tenantId, body);
    ctx.body = ok(order, '收银成功');
  };

  /** GET /api/merchant/pos/orders */
  orders: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { page, pageSize, skip, take } = parsePagination(ctx.query);
    const [items, total] = await service.orders(tenantId, skip, take);
    ctx.body = list(items, total, page, pageSize);
  };

  /** POST /api/merchant/pos/orders/:id/refund */
  refund: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    const order = await service.refund(tenantId, parseInt(id, 10));
    ctx.body = ok(order, '退款成功');
  };
}
