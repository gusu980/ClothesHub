import Koa from 'koa';
import { prisma } from '../../config';
import { ok } from '../../common/response';

/** 用户-活动控制器 */
export class UserActivityController {
  /** GET /api/user/activities */
  list: Koa.Middleware = async (ctx) => {
    const now = new Date();
    const activities = await prisma.activity.findMany({
      where: {
        status: 1,
        startTime: { lte: now },
        endTime: { gte: now },
      },
      orderBy: { createdAt: 'desc' },
    });
    ctx.body = ok(activities);
  };
}
