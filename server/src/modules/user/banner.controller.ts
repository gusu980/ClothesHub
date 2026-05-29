import Koa from 'koa';
import { prisma } from '../../config';
import { ok } from '../../common/response';

/** 用户-Banner 控制器 */
export class UserBannerController {
  /** GET /api/user/banners */
  list: Koa.Middleware = async (ctx) => {
    const now = new Date();
    const banners = await prisma.ad.findMany({
      where: {
        type: 'banner',
        status: 1,
        startTime: { lte: now },
        endTime: { gte: now },
      },
      orderBy: { createdAt: 'desc' },
    });
    ctx.body = ok(banners);
  };
}
