import Koa from 'koa';
import { MerchantCategoryService } from './category.service';
import { ok, list } from '../../common/response';
import { parsePagination } from '../../utils/pagination';
import { BusinessError } from '../../common/errors';

const service = new MerchantCategoryService();

/** 商家-分类管理控制器 */
export class MerchantCategoryController {
  /** GET /api/merchant/categories */
  list: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const categories = await service.list(tenantId);
    ctx.body = ok(categories);
  };

  /** POST /api/merchant/categories */
  create: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const body = ctx.request.body as any;
    const category = await service.create(tenantId, body);
    ctx.body = ok(category, '分类创建成功');
  };

  /** PUT /api/merchant/categories/:id */
  update: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    const body = ctx.request.body as any;
    const category = await service.update(tenantId, parseInt(id, 10), body);
    ctx.body = ok(category, '分类更新成功');
  };

  /** DELETE /api/merchant/categories/:id */
  remove: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    await service.remove(tenantId, parseInt(id, 10));
    ctx.body = ok(null, '分类已删除');
  };
}
