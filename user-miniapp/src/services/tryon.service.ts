import api from './api';
import type { IApiResponse, ITryonResult } from '../types/shared';

/** 试衣额度信息 */
export interface ITryonCredits {
  /** 当前剩余试衣次数 */
  credits: number;
  /** 今日剩余可领取次数（看广告） */
  adRemaining: number;
}

export const tryonService = {
  /** 查询试衣次数与今日可领取次数 */
  getCredits: () =>
    api.get<any, IApiResponse<ITryonCredits>>('/tryon/credits'),

  /**
   * 看完广告后领取试衣次数
   * 服务端有每日频次上限（TRYON_AD_DAILY_LIMIT），超限会抛错
   */
  watchAd: () =>
    api.post<any, IApiResponse<ITryonCredits>>('/tryon/watch-ad'),

  /** 发起试衣生成（消耗 1 次额度）；服务未开通时后端返回 503 提示 */
  generate: (data: { productId: number; userImage?: string }) =>
    api.post<any, IApiResponse<ITryonResult>>('/tryon/generate', data),
};