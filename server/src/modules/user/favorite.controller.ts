import Koa from 'koa';
import { UserFavoriteService } from './favorite.service';
import { ok, list } from '../../common/response';
import { parsePagination } from '../../utils/pagination';

const service = new UserFavoriteService();

/** 用户-收藏控制器 */
export class UserFavoriteController {
  /** GET /api/user/favorites */
  list: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { page, pageSize, skip, take } = parsePagination(ctx.query);
    const [items, total] = await service.list(userId, skip, take);
    ctx.body = list(items, total, page, pageSize);
  };

  /** POST /api/user/favorites/:productId — 收藏/取消收藏（toggle） */
  toggle: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { productId } = ctx.params;
    const result = await service.toggle(userId, parseInt(productId, 10));
    ctx.body = ok(result, result.favorited ? '已收藏' : '已取消收藏');
  };

  /** GET /api/user/favorites/check — 检查是否已收藏 */
  check: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { productId } = ctx.query as { productId?: string };
    if (!productId) {
      ctx.body = ok({ isFavorited: false });
      return;
    }
    const isFavorited = await service.check(userId, parseInt(productId, 10));
    ctx.body = ok({ isFavorited });
  };

  /** DELETE /api/user/favorites/:productId — 取消收藏 */
  remove: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { productId } = ctx.params;
    await service.remove(userId, parseInt(productId, 10));
    ctx.body = ok(null, '已取消收藏');
  };
}
