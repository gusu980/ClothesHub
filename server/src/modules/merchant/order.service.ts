import { prisma } from '../../config';
import { BusinessError } from '../../common/errors';

/** 商家-订单管理服务 */
export class MerchantOrderService {
  /** 订单列表（商家视角） */
  async list(tenantId: string, status?: string, skip: number = 0, take: number = 10) {
    const where: any = { tenantId };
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
          items: true,
          user: { select: { id: true, nickname: true, phone: true } },
        },
      }),
      prisma.order.count({ where }),
    ]);
    return [items, total] as const;
  }

  /** 订单详情 */
  async detail(tenantId: string, id: number) {
    return prisma.order.findFirst({
      where: { id, tenantId },
      include: {
        items: {
          include: {
            product: { select: { id: true, name: true, mainImage: true } },
            sku: { select: { id: true, color: true, size: true } },
          },
        },
        user: { select: { id: true, nickname: true, phone: true, avatar: true } },
        refund: true,
      },
    });
  }

  /** 发货 */
  async ship(tenantId: string, id: number, body: { shipNo: string; shipCompany: string }) {
    const order = await prisma.order.findFirst({ where: { id, tenantId } });
    if (!order) {
      throw new BusinessError('订单不存在', 404);
    }
    if (order.status !== 'paid') {
      throw new BusinessError('只有已支付订单才能发货', 400);
    }

    return prisma.order.update({
      where: { id },
      data: {
        status: 'shipped',
        shipNo: body.shipNo,
        shipCompany: body.shipCompany,
        shipTime: new Date(),
      },
    });
  }

  /** 同意退款（恢复库存 + 更新状态） */
  async approveRefund(tenantId: string, id: number) {
    const order = await prisma.order.findFirst({
      where: { id, tenantId },
      include: { items: true, refund: true },
    });
    if (!order) {
      throw new BusinessError('订单不存在', 404);
    }
    if (order.status !== 'refunding') {
      throw new BusinessError('只有退款中的订单才能审批', 400);
    }
    if (!order.refund) {
      throw new BusinessError('退款记录不存在', 400);
    }

    return prisma.$transaction(async (tx) => {
      // 原子状态迁移：仅当订单仍处于 refunding 时才置为 refunded，防并发重复审批
      const transitioned = await tx.order.updateMany({
        where: { id, tenantId, status: 'refunding' },
        data: { status: 'refunded' },
      });
      if (transitioned.count === 0) {
        throw new BusinessError('订单状态已变更，请刷新后重试', 400);
      }

      // 更新退款记录状态（条件更新，防重复审批）
      const refundUpdated = await tx.refund.updateMany({
        where: { id: order.refund!.id, status: 'pending' },
        data: { status: 'approved' },
      });
      if (refundUpdated.count === 0) {
        throw new BusinessError('退款记录已处理，请刷新后重试', 400);
      }

      // 恢复库存（与状态更新同一事务，抛错时一并回滚）
      for (const item of order.items) {
        await tx.productSku.update({
          where: { id: item.skuId },
          data: {
            stock: { increment: item.quantity },
            version: { increment: 1 },
          },
        });

        // 记录退货流水
        await tx.stockLog.create({
          data: {
            tenantId,
            productId: item.productId,
            skuId: item.skuId,
            type: 'return',
            quantity: item.quantity,
            remark: '退款审批通过，库存回滚',
          },
        });
      }

      // 如果是 POS 订单关联的退款，POS 库存恢复已在 POS 退款流程中处理，此处无需重复操作

      return { orderId: id, status: 'refunded' };
    });
  }

  /** 驳回退款（恢复订单原状态） */
  async rejectRefund(tenantId: string, id: number, rejectReason?: string) {
    const order = await prisma.order.findFirst({
      where: { id, tenantId },
      include: { refund: true },
    });
    if (!order) {
      throw new BusinessError('订单不存在', 404);
    }
    if (order.status !== 'refunding') {
      throw new BusinessError('只有退款中的订单才能审批', 400);
    }
    if (!order.refund) {
      throw new BusinessError('退款记录不存在', 400);
    }

    // 根据退款前的状态恢复（paid/shipped/completed）
    // 判断依据：如果有物流信息则为 shipped，否则为 paid
    let previousStatus: string;
    if (order.shipNo) {
      previousStatus = 'shipped';
    } else if (order.payTime) {
      previousStatus = 'paid';
    } else {
      previousStatus = 'completed';
    }

    return prisma.$transaction(async (tx) => {
      // 更新订单状态恢复
      await tx.order.update({
        where: { id },
        data: { status: previousStatus },
      });

      // 更新退款记录状态为 rejected
      await tx.refund.update({
        where: { id: order.refund!.id },
        data: { status: 'rejected', rejectReason: rejectReason || '商家驳回' },
      });

      return { orderId: id, status: previousStatus };
    });
  }
}
