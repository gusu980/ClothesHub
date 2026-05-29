import Koa from 'koa';
import { MerchantProductService } from './product.service';
import { ok, list } from '../../common/response';
import { parsePagination } from '../../utils/pagination';
import { BusinessError } from '../../common/errors';

const service = new MerchantProductService();

/** 商家-商品管理控制器 */
export class MerchantProductController {
  /** GET /api/merchant/products */
  list: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { page, pageSize, skip, take } = parsePagination(ctx.query);
    const { status, categoryId, keyword } = ctx.query as {
      status?: string;
      categoryId?: string;
      keyword?: string;
    };

    const [items, total] = await service.list(tenantId, { status, categoryId, keyword }, skip, take);
    ctx.body = list(items, total, page, pageSize);
  };

  /** POST /api/merchant/products */
  create: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const body = ctx.request.body as any;
    const product = await service.create(tenantId, body);
    ctx.body = ok(product, '商品创建成功');
  };

  /** GET /api/merchant/products/:id */
  detail: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    const product = await service.detail(tenantId, parseInt(id, 10));
    if (!product) {
      throw new BusinessError('商品不存在', 404);
    }
    ctx.body = ok(product);
  };

  /** PUT /api/merchant/products/:id */
  update: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    const body = ctx.request.body as any;
    const product = await service.update(tenantId, parseInt(id, 10), body);
    ctx.body = ok(product, '商品更新成功');
  };

  /** DELETE /api/merchant/products/:id */
  remove: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    await service.remove(tenantId, parseInt(id, 10));
    ctx.body = ok(null, '商品已删除');
  };

  /** PUT /api/merchant/products/:id/status */
  updateStatus: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    const { status } = ctx.request.body as { status: number };
    if (status === undefined) {
      throw new BusinessError('请指定商品状态', 400);
    }
    const product = await service.updateStatus(tenantId, parseInt(id, 10), status);
    ctx.body = ok(product, '状态更新成功');
  };
}
