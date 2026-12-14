import Koa from 'koa';
import { prisma } from '../../config';
import { ok } from '../../common/response';
import { BusinessError } from '../../common/errors';
import { TRYON_AD_REWARD, TRYON_AD_DAILY_LIMIT } from '../../common/constants';

/** 取当天日期字符串（本地时区，YYYY-MM-DD） */
function today(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** 用户-试衣控制器 */
export class UserTryonController {
  /** GET /api/user/tryon/credits */
  credits: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { tryonCredits: true, tryonAdDate: true, tryonAdCount: true },
    });
    if (!user) {
      throw new BusinessError('用户不存在', 404);
    }
    // 顺带回传当日剩余可领取次数，供前端置灰按钮
    const isToday = user.tryonAdDate === today();
    ctx.body = ok({
      credits: user.tryonCredits,
      adRemaining: Math.max(0, TRYON_AD_DAILY_LIMIT - (isToday ? user.tryonAdCount : 0)),
    });
  };

  /**
   * POST /api/user/tryon/watch-ad
   * 看广告领取试衣次数
   *
   * 安全说明：服务端**无法验证**广告是否被真实完整观看（微信不提供回传凭证），
   * 因此必须依赖客户端 onClose(isEnded) 上报 + 服务端当日频次上限兜底，
   * 否则恶意用户可反复调接口无限刷额度，直接击穿「广告收益覆盖调用成本」的商业模型。
   */
  watchAd: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const day = today();

    const result = await prisma.$transaction(async (tx) => {
      // 事务内重查 + 条件更新：每日上限检查与计数自增原子化，防并发刷额度
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { id: true, tryonAdDate: true, tryonAdCount: true },
      });
      if (!user) {
        throw new BusinessError('用户不存在', 404);
      }

      // 跨天则计数归零
      const alreadyToday = user.tryonAdDate === day;
      const watchedToday = alreadyToday ? user.tryonAdCount : 0;

      if (watchedToday >= TRYON_AD_DAILY_LIMIT) {
        throw new BusinessError(`今日领取次数已用完（每日上限 ${TRYON_AD_DAILY_LIMIT} 次），明天再来`, 400);
      }

      // 条件更新：仅当状态仍为读取值时才自增（乐观并发控制）
      const updatedRows = await tx.user.updateMany({
        where: alreadyToday
          ? { id: userId, tryonAdDate: day, tryonAdCount: watchedToday }
          : { id: userId, NOT: { tryonAdDate: day } },
        data: {
          tryonCredits: { increment: TRYON_AD_REWARD },
          tryonAdDate: day,
          tryonAdCount: { increment: 1 },
        },
      });
      if (updatedRows.count === 0) {
        throw new BusinessError('操作过于频繁，请重试', 400);
      }

      return tx.user.findUniqueOrThrow({
        where: { id: userId },
        select: { tryonCredits: true, tryonAdCount: true, tryonAdDate: true },
      });
    });

    ctx.body = ok(
      {
        credits: result.tryonCredits,
        adRemaining: Math.max(
          0,
          TRYON_AD_DAILY_LIMIT - (result.tryonAdDate === day ? result.tryonAdCount : 0),
        ),
      },
      `获得${TRYON_AD_REWARD}次试衣机会`,
    );
  };

  /**
   * POST /api/user/tryon/generate
   * 发起试衣生成
   *
   * 当前未接入 RunningHub 等三方AI 换衣服务（见 docs/feasibility-ad-tryon.html）：
   * 未配置服务时返回明确提示且**不扣额度**，前端据此降级提示。
   */
  generate: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { productId } = ctx.request.body as { productId?: number };

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { tryonCredits: true },
    });
    if (!user) {
      throw new BusinessError('用户不存在', 404);
    }
    if (!productId) {
      throw new BusinessError('请选择试衣商品', 400);
    }
    if (user.tryonCredits < 1) {
      throw new BusinessError('试衣次数不足', 400);
    }

    throw new BusinessError('在线试衣服务正在配置中，暂不可用', 503);
  };
}