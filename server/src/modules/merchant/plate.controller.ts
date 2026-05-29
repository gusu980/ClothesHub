import Koa from 'koa';
import { MerchantPlateService } from './plate.service';
import { ok, list } from '../../common/response';
import { parsePagination } from '../../utils/pagination';
import { BusinessError } from '../../common/errors';

const service = new MerchantPlateService();

/** 商家-号码牌管理控制器 */
export class MerchantPlateController {
  /** GET /api/merchant/plates */
  list: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { page, pageSize, skip, take } = parsePagination(ctx.query);
    const { status, productId } = ctx.query as { status?: string; productId?: string };

    const [items, total] = await service.list(tenantId, { status, productId }, skip, take);
    ctx.body = list(items, total, page, pageSize);
  };

  /** POST /api/merchant/plates/generate */
  generate: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const body = ctx.request.body as {
      productId: number;
      skuId: number;
      count: number;
    };
    if (!body.productId || !body.skuId || !body.count || body.count <= 0) {
      throw new BusinessError('商品ID、SKU ID 和数量为必填项且数量须大于0', 400);
    }
    if (body.count > 100) {
      throw new BusinessError('单次最多生成100个号码牌', 400);
    }
    const plates = await service.generate(tenantId, body);
    ctx.body = ok(plates, `成功生成 ${plates.length} 个号码牌`);
  };

  /** GET /api/merchant/plates/:plateCode/scan */
  scan: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { plateCode } = ctx.params;
    const plateInfo = await service.scan(tenantId, plateCode);
    ctx.body = ok(plateInfo);
  };

  /** PUT /api/merchant/plates/:id/invalidate */
  invalidate: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    const result = await service.invalidate(tenantId, parseInt(id, 10));
    ctx.body = ok(result, '号码牌已作废');
  };
}
