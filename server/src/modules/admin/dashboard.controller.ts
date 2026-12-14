import Koa from 'koa';
import { prisma } from '../../config';
import { ok } from '../../common/response';

/** 管理员-看板控制器 */
export class AdminDashboardController {
  /** GET /api/admin/dashboard */
  index: Koa.Middleware = async (ctx) => {
    const [
      tenantCount,
      userCount,
      pendingAudit,
      revenueResult,
    ] = await Promise.all([
      prisma.tenant.count(),
      prisma.user.count(),
      prisma.tenant.count({ where: { auditStatus: 0 } }),
      prisma.order.aggregate({
        _sum: { finalAmount: true },
        where: { status: { in: ['paid', 'shipped', 'completed'] } },
      }),
    ]);

    ctx.body = ok({
      totalTenants: tenantCount,
      totalGmv: Number(revenueResult._sum.finalAmount) || 0,
      activeUsers: userCount,
      pendingAudit,
    });
  };
}
