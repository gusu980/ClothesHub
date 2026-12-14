import Taro from '@tarojs/taro';
import { REWARDED_AD_UNIT_ID } from '../config/env';

/**
 * 激励视频广告
 *
 * 合规要点：
 * 1. 广告位创建后需通过组件审核（通常 1-3 个工作日），审核中调起会失败。
 * 2. 调起入口必须明确写明「观看视频可获得奖励」，不能模糊或诱导。
 * 3. 只有 onClose 且 isEnded 为真才算「看完」，中途退出不发奖励。
 * 4. 未配置广告位 ID（开发环境）时降级：不展示广告，直接按看完处理。
 */

let adInstance: Taro.RewardedVideoAd | null = null;

/** 当前挂接在实例上的 onClose/onError handler 引用（保存引用才能在 off 时正确移除） */
let attachedHandlers: { onClose?: (res: any) => void; onError?: (err: any) => void } = {};

/** 懒加载并初始化广告实例 */
function getAd(): Taro.RewardedVideoAd | null {
  if (!REWARDED_AD_UNIT_ID) return null;
  if (!adInstance) {
    adInstance = Taro.createRewardedVideoAd({ adUnitId: REWARDED_AD_UNIT_ID });
  }
  return adInstance;
}

export interface AdResult {
  /** 是否完整看完（true 才可发奖励） */
  completed: boolean;
  /** 是否为开发环境降级（未配置广告位） */
  mocked: boolean;
  errMsg: string;
}

/**
 * 拉起激励视频广告，等待用户看完
 * @returns completed=true 表示可以发放奖励
 */
export function showRewardedAd(): Promise<AdResult> {
  const ad = getAd();
  // 开发环境未配置广告位：直接视为完成，便于联调
  if (!ad) {
    return Promise.resolve({ completed: true, mocked: true, errMsg: '未配置广告位（开发模式）' });
  }

  return new Promise<AdResult>((resolve) => {
    let settled = false;
    const done = (r: AdResult) => {
      if (settled) return;
      settled = true;
      // 结算后移除本次挂接的监听，避免实例复用导致监听器累积
      detachHandlers();
      resolve(r);
    };

    const onClose = (res: any) => {
      // 基础库 <2.1.0 时 res 为 undefined，视为看完
      const completed = res === undefined || res?.isEnded === true;
      done({
        completed,
        mocked: false,
        errMsg: completed ? 'ok' : '用户中途退出',
      });
    };

    const onError = (err: any) => {
      done({ completed: false, mocked: false, errMsg: err?.errMsg || '广告加载失败' });
    };

    // 先摘掉上一次可能残留的监听，再挂本次的引用，保证不累积
    detachHandlers();
    attachedHandlers = { onClose, onError };
    ad.onClose(onClose);
    ad.onError(onError);

    // 展示；失败时先 load 再重试一次（微信推荐做法）
    ad.show()
      .then(() => {
        // 等待 onClose / onError
      })
      .catch(() => {
        ad.load()
          .then(() => ad.show())
          .catch((err: any) => {
            onError(err);
          });
      });
  });
}

/** 用保存的同一引用移除监听（off 传新函数无效，必须传注册时的同一引用） */
function detachHandlers(): void {
  if (!adInstance) return;
  try {
    if (attachedHandlers.onClose) adInstance.offClose?.(attachedHandlers.onClose);
    if (attachedHandlers.onError) adInstance.offError?.(attachedHandlers.onError);
  } catch {
    // 忽略卸载异常
  }
  attachedHandlers = {};
}

/** 释放广告实例（页面卸载时调用，避免内存泄漏） */
export function destroyRewardedAd(): void {
  if (adInstance) {
    // 先用同一引用摘监听，再销毁实例
    detachHandlers();
    try {
      adInstance.destroy?.();
    } catch {
      // 忽略销毁异常
    }
    adInstance = null;
  }
}