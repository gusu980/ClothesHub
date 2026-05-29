import Koa from 'koa';
import { MerchantAdService } from './ad.service';
import { ok, list } from '../../common/response';
import { parsePagination } from '../../utils/pagination';
import { BusinessError } from '../../common/errors';

const service = new MerchantAdService();

/** 商家-广告管理控制器 */
export class MerchantAdController {
  /** GET /api/merchant/ads */
  list: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { page, pageSize, skip, take } = parsePagination(ctx.query);
    const [items, total] = await service.list(tenantId, skip, take);
    ctx.body = list(items, total, page, pageSize);
  };

  /** POST /api/merchant/ads */
  create: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const body = ctx.request.body as any;
    const ad = await service.create(tenantId, body);
    ctx.body = ok(ad, '广告创建成功');
  };

  /** PUT /api/merchant/ads/:id */
  update: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    const body = ctx.request.body as any;
    const ad = await service.update(tenantId, parseInt(id, 10), body);
    ctx.body = ok(ad, '广告更新成功');
  };

  /** DELETE /api/merchant/ads/:id */
  remove: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    await service.remove(tenantId, parseInt(id, 10));
    ctx.body = ok(null, '广告已删除');
  };

  /** PUT /api/merchant/ads/:id/status */
  updateStatus: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    const { status } = ctx.request.body as { status: number };
    if (status === undefined) {
      throw new BusinessError('请指定广告状态', 400);
    }
    const ad = await service.updateStatus(tenantId, parseInt(id, 10), status);
    ctx.body = ok(ad, '状态更新成功');
  };
}
