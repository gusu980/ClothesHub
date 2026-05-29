import { prisma } from '../../config';
import { BusinessError } from '../../common/errors';

/** 用户-购物车服务 */
export class UserCartService {
  /** 购物车列表 */
  async list(userId: number) {
    return prisma.cartItem.findMany({
      where: { userId },
      include: {
        product: { select: { id: true, name: true, mainImage: true, price: true, status: true } },
        sku: { select: { id: true, color: true, size: true, price: true, stock: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /** 加入购物车（已有则+1） */
  async add(userId: number, body: { productId: number; skuId: number; quantity?: number }) {
    const quantity = body.quantity ?? 1;

    // 检查商品和SKU是否存在
    const sku = await prisma.productSku.findFirst({
      where: { id: body.skuId, productId: body.productId },
      include: { product: true },
    });
    if (!sku || sku.product.status !== 1) {
      throw new BusinessError('商品不存在或已下架', 400);
    }

    // 检查是否已在购物车
    const existing = await prisma.cartItem.findUnique({
      where: { userId_skuId: { userId, skuId: body.skuId } },
    });

    if (existing) {
      return prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + quantity },
      });
    }

    return prisma.cartItem.create({
      data: {
        userId,
        productId: body.productId,
        skuId: body.skuId,
        quantity,
        checked: 1,
      },
    });
  }

  /** 更新购物车项 */
  async update(userId: number, id: number, body: { quantity?: number; checked?: number }) {
    const existing = await prisma.cartItem.findFirst({ where: { id, userId } });
    if (!existing) {
      throw new BusinessError('购物车项不存在', 404);
    }
    return prisma.cartItem.update({
      where: { id },
      data: body,
    });
  }

  /** 删除购物车项 */
  async remove(userId: number, id: number) {
    const existing = await prisma.cartItem.findFirst({ where: { id, userId } });
    if (!existing) {
      throw new BusinessError('购物车项不存在', 404);
    }
    await prisma.cartItem.delete({ where: { id } });
  }
}
