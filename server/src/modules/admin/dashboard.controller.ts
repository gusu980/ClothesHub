import Koa from 'koa';
import { prisma } from '../../config';
import { ok } from '../../common/response';

/** 管理员-看板控制器 */
export class AdminDashboardController {
  /** GET /api/admin/dashboard */
  index: Koa.Middleware = async (ctx) => {
    const [
      tenantCount,
      productCount,
      orderCount,
      revenueResult,
    ] = await Promise.all([
      prisma.tenant.count(),
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.aggregate({
        _sum: { finalAmount: true },
        where: { status: { in: ['paid', 'shipped', 'completed'] } },
      }),
    ]);

    ctx.body = ok({
      tenantCount,
      productCount,
      orderCount,
      totalRevenue: revenueResult._sum.finalAmount || 0,
    });
  };
}
