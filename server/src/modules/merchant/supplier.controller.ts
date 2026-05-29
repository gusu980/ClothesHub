import Koa from 'koa';
import { MerchantSupplierService } from './supplier.service';
import { ok, list } from '../../common/response';
import { parsePagination } from '../../utils/pagination';
import { BusinessError } from '../../common/errors';

const service = new MerchantSupplierService();

/** 商家-供应商管理控制器 */
export class MerchantSupplierController {
  /** GET /api/merchant/suppliers */
  list: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { page, pageSize, skip, take } = parsePagination(ctx.query);
    const { keyword } = ctx.query as { keyword?: string };

    const [items, total] = await service.list(tenantId, keyword, skip, take);
    ctx.body = list(items, total, page, pageSize);
  };

  /** POST /api/merchant/suppliers */
  create: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const body = ctx.request.body as any;
    const supplier = await service.create(tenantId, body);
    ctx.body = ok(supplier, '供应商创建成功');
  };

  /** PUT /api/merchant/suppliers/:id */
  update: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    const body = ctx.request.body as any;
    const supplier = await service.update(tenantId, parseInt(id, 10), body);
    ctx.body = ok(supplier, '供应商更新成功');
  };

  /** DELETE /api/merchant/suppliers/:id */
  remove: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    await service.remove(tenantId, parseInt(id, 10));
    ctx.body = ok(null, '供应商已删除');
  };
}
