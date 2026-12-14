import api from './api';
import type {
  IApiResponse,
  IMerchantLoginResult,
} from '../types/shared';

export const authService = {
  /** 商家登录 */
  login: (data: { tenantId: string; password: string }) =>
    api.post<IApiResponse<IMerchantLoginResult>>('/auth/login', data),

  /** 获取当前商家信息 */
  getProfile: () =>
    api.get<IApiResponse<IMerchantLoginResult>>('/auth/profile'),
};
