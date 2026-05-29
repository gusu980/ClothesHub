import Koa from 'koa';
import { MerchantInventoryService } from './inventory.service';
import { ok, list } from '../../common/response';
import { parsePagination } from '../../utils/pagination';
import { BusinessError } from '../../common/errors';

const service = new MerchantInventoryService();

/** 商家-库存管理控制器 */
export class MerchantInventoryController {
  /** POST /api/merchant/inventory/stock-in */
  stockIn: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const body = ctx.request.body as {
      productId: number;
      skuId: number;
      quantity: number;
      remark?: string;
      supplierId?: number;
    };
    if (!body.productId || !body.skuId || !body.quantity || body.quantity <= 0) {
      throw new BusinessError('商品ID、SKU ID 和数量为必填项且数量须大于0', 400);
    }
    const result = await service.stockIn(tenantId, body);
    ctx.body = ok(result, '入库成功');
  };

  /** POST /api/merchant/inventory/stock-out */
  stockOut: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const body = ctx.request.body as {
      productId: number;
      skuId: number;
      quantity: number;
      remark?: string;
    };
    if (!body.productId || !body.skuId || !body.quantity || body.quantity <= 0) {
      throw new BusinessError('商品ID、SKU ID 和数量为必填项且数量须大于0', 400);
    }
    const result = await service.stockOut(tenantId, body);
    ctx.body = ok(result, '出库成功');
  };

  /** GET /api/merchant/inventory/logs */
  logs: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { page, pageSize, skip, take } = parsePagination(ctx.query);
    const { type, productId } = ctx.query as { type?: string; productId?: string };

    const [items, total] = await service.logs(tenantId, { type, productId }, skip, take);
    ctx.body = list(items, total, page, pageSize);
  };

  /** GET /api/merchant/inventory/overview */
  overview: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const result = await service.overview(tenantId);
    ctx.body = ok(result);
  };
}
