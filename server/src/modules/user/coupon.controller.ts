import Koa from 'koa';
import { UserCouponService } from './coupon.service';
import { ok } from '../../common/response';
import { BusinessError } from '../../common/errors';

const service = new UserCouponService();

/** 用户-优惠券控制器 */
export class UserCouponController {
  /** GET /api/user/coupons */
  list: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const coupons = await service.list(userId);
    ctx.body = ok(coupons);
  };

  /** POST /api/user/coupons/:id/claim */
  claim: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { id } = ctx.params;
    const userCoupon = await service.claim(userId, parseInt(id, 10));
    ctx.body = ok(userCoupon, '领取成功');
  };
}
