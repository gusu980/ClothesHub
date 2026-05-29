import Koa from 'koa';
import { UserReviewService } from './review.service';
import { ok } from '../../common/response';
import { BusinessError } from '../../common/errors';

const service = new UserReviewService();

/** 用户-评价控制器 */
export class UserReviewController {
  /** POST /api/user/reviews */
  create: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const body = ctx.request.body as {
      productId: number;
      orderId: number;
      rating: number;
      content?: string;
      images?: string[];
    };
    if (!body.productId || !body.orderId || !body.rating) {
      throw new BusinessError('商品ID、订单ID和评分为必填项', 400);
    }
    if (body.rating < 1 || body.rating > 5) {
      throw new BusinessError('评分须为1-5', 400);
    }
    const review = await service.create(userId, body);
    ctx.body = ok(review, '评价提交成功');
  };
}
