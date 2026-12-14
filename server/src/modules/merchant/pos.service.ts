import crypto from 'crypto';
import { prisma } from '../../config';
import { BusinessError } from '../../common/errors';
import { POS_ORDER_PREFIX } from '../../common/constants';

/** POS 收银结算请求体 */
interface CheckoutBody {
  items: Array<{
    plateId?: number;
    productId: number;
    skuId: number;
    quantity: number;
  }>;
  payMethod: string;
  discountAmount?: number;
}

/** 生成 POS 订单号（crypto 高熵随机数，避免撞 orderNo unique） */
function generatePOSOrderNo(): string {
  return `${POS_ORDER_PREFIX}${Date.now()}${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

/** 商家-POS 收银服务 */
export class MerchantPOSService {
  /** POS 扫码 */
  async scan(tenantId: string, plateCode: string) {
    const plate = await prisma.numberPlate.findUnique({
      where: { plateCode },
      include: {
        product: { select: { id: true, name: true, mainImage: true, price: true } },
        sku: { select: { id: true, color: true, size: true, price: true, stock: true } },
      },
    });
    if (!plate || plate.tenantId !== tenantId) {
      throw new BusinessError('号码牌不存在', 404);
    }
    if (plate.status !== 0) {
      throw new BusinessError('该号码牌已使用', 400);
    }
    return {
      plateId: plate.id,
      plateCode: plate.plateCode,
      status: plate.status,
      product: plate.product,
      sku: plate.sku,
    };
  }

  /** POS 收银结算（事务） */
  async checkout(tenantId: string, body: CheckoutBody) {
    return prisma.$transaction(async (tx) => {
      let totalAmount = 0;
      const orderItems: Array<{
        plateId: number | null;
        productId: number;
        skuId: number;
        productName: string;
        skuColor: string;
        skuSize: string;
        price: number;
        quantity: number;
      }> = [];

      for (const item of body.items) {
        // 获取 SKU 和商品信息
        const sku = await tx.productSku.findUnique({
          where: { id: item.skuId },
          include: { product: true },
        });
        if (!sku || sku.product.tenantId !== tenantId) {
          throw new BusinessError(`SKU ${item.skuId} 不存在`, 404);
        }

        // 乐观锁扣减库存
        const result = await tx.productSku.updateMany({
          where: {
            id: item.skuId,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
            version: { increment: 1 },
          },
        });
        if (result.count === 0) {
          throw new BusinessError(`商品 ${sku.product.name} 库存不足`, 400);
        }

        // 如果关联号码牌，原子标记为已售（条件更新防并发重复消费）
        if (item.plateId) {
          const plate = await tx.numberPlate.updateMany({
            where: { id: item.plateId, tenantId, status: 0 },
            data: { status: 1 },
          });
          if (plate.count === 0) {
            throw new BusinessError('号码牌已被使用或不存在', 400);
          }
        }

        // 记录出库流水（productId 取 SKU 关联的真实商品，不接受请求体传入，防 spoofing）
        await tx.stockLog.create({
          data: {
            tenantId,
            productId: sku.productId,
            skuId: item.skuId,
            type: 'sale',
            quantity: -item.quantity,
            remark: 'POS收银出库',
          },
        });

        const price = Number(sku.price);
        totalAmount += price * item.quantity;

        orderItems.push({
          plateId: item.plateId ?? null,
          productId: sku.productId,
          skuId: item.skuId,
          productName: sku.product.name,
          skuColor: sku.color,
          skuSize: sku.size,
          price,
          quantity: item.quantity,
        });
      }

      const discountAmount = body.discountAmount ?? 0;
      const finalAmount = Math.max(0, totalAmount - discountAmount);

      // 创建 POS 订单
      const posOrder = await tx.posOrder.create({
        data: {
          tenantId,
          orderNo: generatePOSOrderNo(),
          totalAmount,
          discountAmount,
          finalAmount,
          payMethod: body.payMethod,
          payStatus: 1,
          items: {
            create: orderItems.map((oi) => ({
              plateId: oi.plateId,
              productId: oi.productId,
              skuId: oi.skuId,
              productName: oi.productName,
              skuColor: oi.skuColor,
              skuSize: oi.skuSize,
              price: oi.price,
              quantity: oi.quantity,
            })),
          },
        },
        include: { items: true },
      });

      return posOrder;
    });
  }

  /** POS 订单列表 */
  async orders(tenantId: string, skip: number, take: number) {
    const [items, total] = await Promise.all([
      prisma.posOrder.findMany({
        where: { tenantId },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: { items: true },
      }),
      prisma.posOrder.count({ where: { tenantId } }),
    ]);
    return [items, total] as const;
  }

  /** POS 退款（事务：恢复库存 + 更新号码牌 + 写流水 + 更新订单） */
  async refund(tenantId: string, id: number) {
    const posOrder = await prisma.posOrder.findFirst({
      where: { id, tenantId },
      include: { items: true },
    });
    if (!posOrder) {
      throw new BusinessError('POS 订单不存在', 404);
    }
    if (posOrder.payStatus === 2) {
      throw new BusinessError('订单已退款', 400);
    }
    if (posOrder.payStatus === 0) {
      throw new BusinessError('订单未支付，无法退款', 400);
    }

    return prisma.$transaction(async (tx) => {
      // 原子状态迁移：仅当仍为已支付时才置为已退款，防并发重复退款
      const transitioned = await tx.posOrder.updateMany({
        where: { id, tenantId, payStatus: 1 },
        data: { payStatus: 2 },
      });
      if (transitioned.count === 0) {
        throw new BusinessError('订单状态已变更，请刷新后重试', 400);
      }

      // 恢复库存 + 更新号码牌 + 记录流水（与状态更新同一事务）
      for (const item of posOrder.items) {
        await tx.productSku.update({
          where: { id: item.skuId },
          data: {
            stock: { increment: item.quantity },
            version: { increment: 1 },
          },
        });

        // 如果有关联号码牌，恢复为已退状态
        if (item.plateId) {
          await tx.numberPlate.update({
            where: { id: item.plateId },
            data: { status: 2 },
          });
        }

        // 记录退货流水
        await tx.stockLog.create({
          data: {
            tenantId,
            productId: item.productId,
            skuId: item.skuId,
            type: 'return',
            quantity: item.quantity,
            remark: 'POS退款退货',
          },
        });
      }

      return tx.posOrder.findUniqueOrThrow({
        where: { id },
        include: { items: true },
      });
    });
  }
}
