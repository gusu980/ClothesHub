import { prisma } from '../../config';
import { BusinessError } from '../../common/errors';
import { ORDER_PREFIX } from '../../common/constants';

/** 创建订单请求体 */
interface CreateOrderBody {
  addressId: number;
  couponId?: number;
  items: Array<{ productId: number; skuId: number; quantity: number }>;
  remark?: string;
}

/** 生成订单号 */
function generateOrderNo(): string {
  return `${ORDER_PREFIX}${Date.now()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

/** 用户-订单服务 */
export class UserOrderService {
  /** 创建订单（事务：预扣库存乐观锁+计算优惠+创建Order+OrderItem+清购物车） */
  async create(userId: number, body: CreateOrderBody) {
    // 获取地址
    const address = await prisma.address.findFirst({ where: { id: body.addressId, userId } });
    if (!address) {
      throw new BusinessError('收货地址不存在', 400);
    }

    // 计算商品总价和验证
    let totalAmount = 0;
    const orderItemData: Array<{
      productId: number;
      skuId: number;
      productName: string;
      skuColor: string;
      skuSize: string;
      unitPrice: number;
      quantity: number;
      skuVersion: number;
    }> = [];

    let tenantId = '';

    for (const item of body.items) {
      const sku = await prisma.productSku.findUnique({
        where: { id: item.skuId },
        include: { product: true },
      });
      if (!sku || sku.product.status !== 1) {
        throw new BusinessError(`商品不存在或已下架`, 400);
      }
      if (sku.stock < item.quantity) {
        throw new BusinessError(`商品 ${sku.product.name} 库存不足`, 400);
      }

      if (!tenantId) {
        tenantId = sku.product.tenantId;
      } else if (tenantId !== sku.product.tenantId) {
        throw new BusinessError('暂不支持跨商家下单', 400);
      }

      const unitPrice = Number(sku.price);
      totalAmount += unitPrice * item.quantity;

      orderItemData.push({
        productId: item.productId,
        skuId: item.skuId,
        productName: sku.product.name,
        skuColor: sku.color,
        skuSize: sku.size,
        unitPrice,
        quantity: item.quantity,
        skuVersion: sku.version,
      });
    }

    // 计算优惠
    let discountAmount = 0;
    if (body.couponId) {
      const userCoupon = await prisma.userCoupon.findFirst({
        where: { id: body.couponId, userId, status: 0 },
        include: { coupon: true },
      });
      if (userCoupon && userCoupon.coupon) {
        const coupon = userCoupon.coupon;
        const now = new Date();
        if (coupon.status === 1 && now >= coupon.startTime && now <= coupon.endTime) {
          if (Number(coupon.minAmount) <= totalAmount) {
            if (coupon.type === 'fixed') {
              discountAmount = Number(coupon.value);
            } else if (coupon.type === 'percent') {
              discountAmount = Math.floor(totalAmount * Number(coupon.value) / 100);
            }
          }
        }
      }
    }

    const finalAmount = Math.max(0, totalAmount - discountAmount);

    return prisma.$transaction(async (tx) => {
      // 乐观锁扣减库存
      for (const item of orderItemData) {
        const result = await tx.productSku.updateMany({
          where: {
            id: item.skuId,
            version: item.skuVersion,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
            version: { increment: 1 },
          },
        });
        if (result.count === 0) {
          throw new BusinessError(`商品库存不足，请重试`, 400);
        }
      }

      // 创建订单
      const order = await tx.order.create({
        data: {
          orderNo: generateOrderNo(),
          tenantId,
          userId,
          status: 'pending',
          totalAmount,
          discountAmount,
          finalAmount,
          addressSnapshot: JSON.stringify({
            name: address.name,
            phone: address.phone,
            province: address.province,
            city: address.city,
            district: address.district,
            detail: address.detail,
          }),
          remark: body.remark,
          couponId: body.couponId,
          items: {
            create: orderItemData.map((item) => ({
              productId: item.productId,
              skuId: item.skuId,
              productName: item.productName,
              skuColor: item.skuColor,
              skuSize: item.skuSize,
              unitPrice: item.unitPrice,
              quantity: item.quantity,
            })),
          },
        },
        include: { items: true },
      });

      // 清除购物车中已下单的商品
      const skuIds = orderItemData.map((i) => i.skuId);
      await tx.cartItem.deleteMany({
        where: { userId, skuId: { in: skuIds } },
      });

      // 使用优惠券
      if (body.couponId) {
        await tx.userCoupon.update({
          where: { id: body.couponId },
          data: { status: 1, usedAt: new Date() },
        });
      }

      // 更新商品销量
      for (const item of orderItemData) {
        await tx.product.update({
          where: { id: item.productId },
          data: { soldCount: { increment: item.quantity } },
        });
      }

      return order;
    });
  }

  /** 订单列表 */
  async list(userId: number, status?: string, skip: number = 0, take: number = 10) {
    const where: any = { userId };
    if (status) {
      where.status = status;
    }

    const [items, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          items: {
            include: {
              product: { select: { id: true, name: true, mainImage: true } },
              sku: { select: { id: true, color: true, size: true } },
            },
          },
        },
      }),
      prisma.order.count({ where }),
    ]);
    return [items, total] as const;
  }

  /** 订单详情 */
  async detail(userId: number, id: number) {
    return prisma.order.findFirst({
      where: { id, userId },
      include: {
        items: {
          include: {
            product: { select: { id: true, name: true, mainImage: true } },
            sku: { select: { id: true, color: true, size: true } },
          },
        },
        refund: true,
      },
    });
  }

  /** 模拟支付 */
  async pay(userId: number, id: number, payMethod: string) {
    const order = await prisma.order.findFirst({ where: { id, userId } });
    if (!order) {
      throw new BusinessError('订单不存在', 404);
    }
    if (order.status !== 'pending') {
      throw new BusinessError('订单状态不正确', 400);
    }

    return prisma.order.update({
      where: { id },
      data: {
        status: 'paid',
        payMethod,
        payTime: new Date(),
      },
    });
  }

  /** 取消订单（恢复库存） */
  async cancel(userId: number, id: number) {
    const order = await prisma.order.findFirst({
      where: { id, userId },
      include: { items: true },
    });
    if (!order) {
      throw new BusinessError('订单不存在', 404);
    }
    if (order.status !== 'pending') {
      throw new BusinessError('只有待支付订单才能取消', 400);
    }

    return prisma.$transaction(async (tx) => {
      // 恢复库存
      for (const item of order.items) {
        await tx.productSku.update({
          where: { id: item.skuId },
          data: {
            stock: { increment: item.quantity },
            version: { increment: 1 },
          },
        });
        // 恢复销量
        await tx.product.update({
          where: { id: item.productId },
          data: { soldCount: { decrement: item.quantity } },
        });
      }

      return tx.order.update({
        where: { id },
        data: {
          status: 'cancelled',
          cancelTime: new Date(),
          cancelReason: '用户主动取消',
        },
      });
    });
  }

  /** 确认收货 */
  async confirm(userId: number, id: number) {
    const order = await prisma.order.findFirst({ where: { id, userId } });
    if (!order) {
      throw new BusinessError('订单不存在', 404);
    }
    if (order.status !== 'shipped') {
      throw new BusinessError('只有已发货订单才能确认收货', 400);
    }

    return prisma.order.update({
      where: { id },
      data: {
        status: 'completed',
        completeTime: new Date(),
      },
    });
  }

  /** 申请售后 */
  async refund(userId: number, id: number, body: { type: string; reason: string }) {
    const order = await prisma.order.findFirst({ where: { id, userId } });
    if (!order) {
      throw new BusinessError('订单不存在', 404);
    }
    if (!['paid', 'shipped', 'completed'].includes(order.status)) {
      throw new BusinessError('当前订单状态不支持售后', 400);
    }

    // 检查是否已有退款申请
    const existingRefund = await prisma.refund.findUnique({ where: { orderId: id } });
    if (existingRefund) {
      throw new BusinessError('已提交过售后申请', 400);
    }

    return prisma.$transaction(async (tx) => {
      const refund = await tx.refund.create({
        data: {
          orderId: id,
          type: body.type,
          reason: body.reason,
          amount: order.finalAmount,
          status: 'pending',
        },
      });

      await tx.order.update({
        where: { id },
        data: { status: 'refunding' },
      });

      return refund;
    });
  }
}
