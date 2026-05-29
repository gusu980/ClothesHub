import { prisma } from '../../config';
import { BusinessError } from '../../common/errors';

/** 用户-收藏服务 */
export class UserFavoriteService {
  /** 收藏列表 */
  async list(userId: number, skip: number, take: number) {
    const where = { userId };
    const [items, total] = await Promise.all([
      prisma.favorite.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          product: { select: { id: true, name: true, mainImage: true, price: true, status: true } },
        },
      }),
      prisma.favorite.count({ where }),
    ]);
    return [items, total] as const;
  }

  /** 收藏/取消收藏（toggle） */
  async toggle(userId: number, productId: number) {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw new BusinessError('商品不存在', 404);
    }

    const existing = await prisma.favorite.findUnique({
      where: { userId_productId: { userId, productId } },
    });

    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } });
      return { favorited: false };
    }

    await prisma.favorite.create({
      data: { userId, productId },
    });
    return { favorited: true };
  }

  /** 检查是否已收藏 */
  async check(userId: number, productId: number): Promise<boolean> {
    const existing = await prisma.favorite.findUnique({
      where: { userId_productId: { userId, productId } },
    });
    return !!existing;
  }

  /** 取消收藏 */
  async remove(userId: number, productId: number) {
    const existing = await prisma.favorite.findUnique({
      where: { userId_productId: { userId, productId } },
    });
    if (!existing) {
      throw new BusinessError('未收藏该商品', 400);
    }
    await prisma.favorite.delete({ where: { id: existing.id } });
  }
}
