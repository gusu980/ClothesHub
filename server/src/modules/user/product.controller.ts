import Koa from 'koa';
import { UserProductService } from './product.service';
import { ok, list } from '../../common/response';
import { parsePagination } from '../../utils/pagination';
import { BusinessError } from '../../common/errors';

const service = new UserProductService();

/** 用户-商品控制器 */
export class UserProductController {
  /** GET /api/user/products */
  list: Koa.Middleware = async (ctx) => {
    const { page, pageSize, skip, take } = parsePagination(ctx.query);
    const { categoryId, tenantId, sortBy, sortOrder } = ctx.query as {
      categoryId?: string;
      tenantId?: string;
      sortBy?: string;
      sortOrder?: string;
    };

    const [items, total] = await service.list({ categoryId, tenantId, sortBy, sortOrder }, skip, take);
    ctx.body = list(items, total, page, pageSize);
  };

  /** GET /api/user/products/search */
  search: Koa.Middleware = async (ctx) => {
    const { page, pageSize, skip, take } = parsePagination(ctx.query);
    const { keyword } = ctx.query as { keyword?: string };
    if (!keyword) {
      throw new BusinessError('搜索关键词不能为空', 400);
    }
    const [items, total] = await service.search(keyword, skip, take);
    ctx.body = list(items, total, page, pageSize);
  };

  /** GET /api/user/products/:id */
  detail: Koa.Middleware = async (ctx) => {
    const { id } = ctx.params;
    const product = await service.detail(parseInt(id, 10));
    if (!product) {
      throw new BusinessError('商品不存在', 404);
    }
    ctx.body = ok(product);
  };

  /** GET /api/user/products/:id/reviews */
  reviews: Koa.Middleware = async (ctx) => {
    const { id } = ctx.params;
    const { page, pageSize, skip, take } = parsePagination(ctx.query);
    const [items, total] = await service.reviews(parseInt(id, 10), skip, take);
    ctx.body = list(items, total, page, pageSize);
  };
}
