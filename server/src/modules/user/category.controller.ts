import Koa from 'koa';
import { UserCategoryService } from './category.service';
import { ok } from '../../common/response';

const service = new UserCategoryService();

/** 用户-分类控制器 */
export class UserCategoryController {
  /**
   * GET /api/user/categories
   * 返回启用中的分类树（跨租户）
   * query: tenantId 可选，按租户过滤
   */
  tree: Koa.Middleware = async (ctx) => {
    const { tenantId } = ctx.query as { tenantId?: string };
    const categories = await service.tree(tenantId);
    ctx.body = ok(categories);
  };

  /**
   * GET /api/user/categories/flat
   * 平铺列表（含二级），便于按 id 反查名称
   */
  flat: Koa.Middleware = async (ctx) => {
    const { tenantId } = ctx.query as { tenantId?: string };
    const categories = await service.flat(tenantId);
    ctx.body = ok(categories);
  };
}
