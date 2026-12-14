import api from './api';
import type {
  IApiResponse,
  IUserCoupon,
} from '../types/shared';

export const couponService = {
  /** 获取用户优惠券列表 */
  getList: (params?: { status?: number }) =>
    api.get<any, IApiResponse<IUserCoupon[]>>('/coupons', { params }),

  /** 领取优惠券 */
  claim: (couponId: number) =>
    api.post<any, IApiResponse<IUserCoupon>>('/coupons/claim', { couponId }),
};
