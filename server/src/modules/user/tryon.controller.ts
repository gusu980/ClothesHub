import Koa from 'koa';
import { prisma } from '../../config';
import { ok } from '../../common/response';
import { BusinessError } from '../../common/errors';
import { TRYON_AD_REWARD } from '../../common/constants';

/** 用户-试衣控制器 */
export class UserTryonController {
  /** GET /api/user/tryon/credits */
  credits: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { tryonCredits: true },
    });
    if (!user) {
      throw new BusinessError('用户不存在', 404);
    }
    ctx.body = ok({ credits: user.tryonCredits });
  };

  /** POST /api/user/tryon/watch-ad */
  watchAd: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new BusinessError('用户不存在', 404);
    }

    // 增加试衣次数
    const updated = await prisma.user.update({
      where: { id: userId },
      data: { tryonCredits: { increment: TRYON_AD_REWARD } },
      select: { tryonCredits: true },
    });

    // 创建广告观看记录（使用 StockLog 模型或自定义逻辑，此处简单实现）
    // 可以在后续版本中添加专门的 AdWatchLog 表

    ctx.body = ok({ credits: updated.tryonCredits }, `获得${TRYON_AD_REWARD}次试衣机会`);
  };
}
