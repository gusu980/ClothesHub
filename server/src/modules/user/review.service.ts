import { prisma } from '../../config';
import { BusinessError } from '../../common/errors';

/** 用户-评价服务 */
export class UserReviewService {
  /** 提交评价 */
  async create(userId: number, body: { productId: number; orderId: number; rating: number; content?: string; images?: string[] }) {
    // 检查订单是否属于该用户且已完成
    const order = await prisma.order.findFirst({
      where: { id: body.orderId, userId, status: { in: ['completed', 'shipped'] } },
      include: { items: { select: { productId: true } } },
    });
    if (!order) {
      throw new BusinessError('订单不存在或未完成', 400);
    }

    // 归属校验：评价的商品必须在该订单的商品中存在
    const inOrder = order.items.some((item) => item.productId === body.productId);
    if (!inOrder) {
      throw new BusinessError('该商品不在订单中，无法评价', 400);
    }

    // 检查是否已评价
    const existingReview = await prisma.review.findFirst({
      where: { userId, productId: body.productId, orderId: body.orderId },
    });
    if (existingReview) {
      throw new BusinessError('您已评价过该商品', 400);
    }

    return prisma.review.create({
      data: {
        userId,
        productId: body.productId,
        orderId: body.orderId,
        rating: body.rating,
        content: body.content,
        images: body.images ? JSON.stringify(body.images) : undefined,
      },
    });
  }
}
