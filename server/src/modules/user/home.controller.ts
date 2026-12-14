import Koa from 'koa';
import { prisma } from '../../config';
import { ok } from '../../common/response';

/** 用户-首页控制器 */
export class UserHomeController {
  /** GET /api/user/home — 首页数据（轮播图+推荐商品+分类） */
  index: Koa.Middleware = async (ctx) => {
    const now = new Date();

    const [ads, categories, recommendProducts] = await Promise.all([
      // 轮播图广告
      prisma.ad.findMany({
        where: {
          status: 1,
          type: 'banner',
          position: 'home_top',
          startTime: { lte: now },
          endTime: { gte: now },
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      // 商品分类
      prisma.category.findMany({
        where: { status: 1, parentId: null },
        include: { children: { where: { status: 1 } } },
        orderBy: { sort: 'desc' },
        take: 20,
      }),
      // 推荐商品（按销量排序）
      prisma.product.findMany({
        where: { status: 1 },
        orderBy: { soldCount: 'desc' },
        take: 10,
        include: { skus: true, category: { select: { id: true, name: true } } },
      }),
    ]);

    ctx.body = ok({
      banners: ads,
      categories,
      recommendProducts,
    });
  };
}
