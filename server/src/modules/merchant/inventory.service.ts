import { prisma } from '../../config';
import { BusinessError } from '../../common/errors';

/** 入库请求体 */
interface StockInBody {
  productId: number;
  skuId: number;
  quantity: number;
  remark?: string;
  supplierId?: number;
}

/** 出库请求体 */
interface StockOutBody {
  productId: number;
  skuId: number;
  quantity: number;
  remark?: string;
}

/** 商家-库存管理服务 */
export class MerchantInventoryService {
  /** 入库（增加库存 + 记录流水） */
  async stockIn(tenantId: string, body: StockInBody) {
    const sku = await prisma.productSku.findFirst({
      where: { id: body.skuId, product: { tenantId, id: body.productId } },
    });
    if (!sku) {
      throw new BusinessError('SKU 不存在', 404);
    }

    return prisma.$transaction(async (tx) => {
      const updated = await tx.productSku.update({
        where: { id: body.skuId },
        data: {
          stock: { increment: body.quantity },
          version: { increment: 1 },
        },
      });

      const log = await tx.stockLog.create({
        data: {
          tenantId,
          productId: body.productId,
          skuId: body.skuId,
          type: 'purchase',
          quantity: body.quantity,
          remark: body.remark || '手动入库',
          supplierId: body.supplierId,
        },
      });

      return { sku: updated, log };
    });
  }

  /** 出库（扣减库存 + 记录流水，使用乐观锁） */
  async stockOut(tenantId: string, body: StockOutBody) {
    const sku = await prisma.productSku.findFirst({
      where: { id: body.skuId, product: { tenantId, id: body.productId } },
    });
    if (!sku) {
      throw new BusinessError('SKU 不存在', 404);
    }
    if (sku.stock < body.quantity) {
      throw new BusinessError('库存不足', 400);
    }

    return prisma.$transaction(async (tx) => {
      const result = await tx.productSku.updateMany({
        where: {
          id: body.skuId,
          version: sku.version,
          stock: { gte: body.quantity },
        },
        data: {
          stock: { decrement: body.quantity },
          version: { increment: 1 },
        },
      });
      if (result.count === 0) {
        throw new BusinessError('库存不足，请重试', 400);
      }

      const log = await tx.stockLog.create({
        data: {
          tenantId,
          productId: body.productId,
          skuId: body.skuId,
          type: 'adjust',
          quantity: -body.quantity,
          remark: body.remark || '手动出库',
        },
      });

      return { log };
    });
  }

  /** 库存流水查询 */
  async logs(
    tenantId: string,
    filter: { type?: string; productId?: string },
    skip: number,
    take: number,
  ) {
    const where: any = { tenantId };
    if (filter.type) {
      where.type = filter.type;
    }
    if (filter.productId) {
      const parsed = parseInt(filter.productId, 10);
      if (!Number.isNaN(parsed)) where.productId = parsed;
    }

    const [items, total] = await Promise.all([
      prisma.stockLog.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          product: { select: { id: true, name: true } },
          sku: { select: { id: true, color: true, size: true } },
          supplier: { select: { id: true, name: true } },
        },
      }),
      prisma.stockLog.count({ where }),
    ]);
    return [items, total] as const;
  }

  /** 库存概览 */
  async overview(tenantId: string) {
    const [totalProducts, totalSkus, lowStockSkus, stockValueResult] = await Promise.all([
      // 总商品数
      prisma.product.count({ where: { tenantId } }),
      // 总 SKU 数
      prisma.productSku.count({
        where: { product: { tenantId } },
      }),
      // 低库存 SKU 数（库存 < 10）
      prisma.productSku.count({
        where: {
          product: { tenantId },
          stock: { lt: 10 },
        },
      }),
      // 库存总值（SKU.price * SKU.stock 之和）
      prisma.productSku.findMany({
        where: { product: { tenantId } },
        select: { price: true, stock: true },
      }),
    ]);

    // 计算库存总值
    let totalStockValue = 0;
    for (const sku of stockValueResult) {
      totalStockValue += Number(sku.price) * sku.stock;
    }

    return {
      totalProducts,
      totalSkus,
      lowStockSkus,
      totalStockValue,
    };
  }
}
