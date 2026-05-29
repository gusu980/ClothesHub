import api from './api';
import type {
  IApiResponse,
  IMerchantLoginPayload,
  IMerchantLoginResult,
} from '@clotheshub/shared';

export const authService = {
  /** 商家登录 */
  login: (data: { tenantId: string; password: string }) =>
    api.post<any, IApiResponse<IMerchantLoginResult>>('/auth/login', data),

  /** 获取当前商家信息 */
  getProfile: () =>
    api.get<any, IApiResponse<IMerchantLoginResult>>('/auth/profile'),
};
