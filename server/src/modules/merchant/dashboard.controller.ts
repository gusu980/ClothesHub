import Koa from 'koa';
import { prisma } from '../../config';
import { ok } from '../../common/response';
import dayjs from 'dayjs';

/** 商家-看板控制器 */
export class MerchantDashboardController {
  /** GET /api/merchant/dashboard */
  index: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const todayStart = dayjs().startOf('day').toDate();

    const [
      todayOrders,
      todayRevenue,
      productCount,
      activeProductCount,
      lowStockSkus,
    ] = await Promise.all([
      // 今日订单数
      prisma.order.count({
        where: { tenantId, createdAt: { gte: todayStart } },
      }),
      // 今日营收
      prisma.order.aggregate({
        _sum: { finalAmount: true },
        where: {
          tenantId,
          status: { in: ['paid', 'shipped', 'completed'] },
          createdAt: { gte: todayStart },
        },
      }),
      // 商品总数
      prisma.product.count({ where: { tenantId } }),
      // 在售商品数（status = 1）
      prisma.product.count({ where: { tenantId, status: 1 } }),
      // 库存预警（stock < 10）
      prisma.productSku.count({
        where: {
          product: { tenantId },
          stock: { lt: 10 },
        },
      }),
    ]);

    // 字段名与 shared/src/api.ts 的 IMerchantDashboard 契约保持一致
    ctx.body = ok({
      totalProducts: productCount,
      activeProducts: activeProductCount,
      todayOrders,
      totalRevenue: todayRevenue._sum.finalAmount || 0,
      lowStock: lowStockSkus,
    });
  };
}
