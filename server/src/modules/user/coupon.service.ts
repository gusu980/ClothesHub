import { prisma } from '../../config';
import { BusinessError } from '../../common/errors';

/** 用户-优惠券服务 */
export class UserCouponService {
  /** 我的优惠券列表 */
  async list(userId: number) {
    return prisma.userCoupon.findMany({
      where: { userId },
      include: { coupon: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  /** 领取优惠券 */
  async claim(userId: number, couponId: number) {
    const coupon = await prisma.coupon.findUnique({ where: { id: couponId } });
    if (!coupon) {
      throw new BusinessError('优惠券不存在', 404);
    }
    if (coupon.status !== 1) {
      throw new BusinessError('优惠券不可用', 400);
    }
    const now = new Date();
    if (now < coupon.startTime || now > coupon.endTime) {
      throw new BusinessError('优惠券不在有效期内', 400);
    }
    if (coupon.usedCount >= coupon.totalCount) {
      throw new BusinessError('优惠券已被领完', 400);
    }

    // 检查是否已领取
    const existing = await prisma.userCoupon.findUnique({
      where: { userId_couponId: { userId, couponId } },
    });
    if (existing) {
      throw new BusinessError('您已领取过该优惠券', 400);
    }

    return prisma.$transaction(async (tx) => {
      const userCoupon = await tx.userCoupon.create({
        data: { userId, couponId, status: 0 },
      });

      await tx.coupon.update({
        where: { id: couponId },
        data: { usedCount: { increment: 1 } },
      });

      return userCoupon;
    });
  }
}
