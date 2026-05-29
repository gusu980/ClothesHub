import Koa from 'koa';
import { MerchantActivityService } from './activity.service';
import { ok, list } from '../../common/response';
import { parsePagination } from '../../utils/pagination';
import { BusinessError } from '../../common/errors';

const service = new MerchantActivityService();

/** 商家-活动管理控制器 */
export class MerchantActivityController {
  /** GET /api/merchant/activities */
  list: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { page, pageSize, skip, take } = parsePagination(ctx.query);
    const [items, total] = await service.list(tenantId, skip, take);
    ctx.body = list(items, total, page, pageSize);
  };

  /** POST /api/merchant/activities */
  create: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const body = ctx.request.body as any;
    const activity = await service.create(tenantId, body);
    ctx.body = ok(activity, '活动创建成功');
  };

  /** PUT /api/merchant/activities/:id */
  update: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    const body = ctx.request.body as any;
    const activity = await service.update(tenantId, parseInt(id, 10), body);
    ctx.body = ok(activity, '活动更新成功');
  };

  /** DELETE /api/merchant/activities/:id */
  remove: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    await service.remove(tenantId, parseInt(id, 10));
    ctx.body = ok(null, '活动已删除');
  };

  /** POST /api/merchant/activities/:id/push */
  push: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    const result = await service.push(tenantId, parseInt(id, 10));
    ctx.body = ok(result, '活动推送成功');
  };
}
