import api from './api';
import type {
  IApiResponse,
  IUserLoginPayload,
  IUserLoginResult,
} from '@clotheshub/shared';

export const authService = {
  /** 用户登录（微信授权） */
  login: (data: IUserLoginPayload) =>
    api.post<any, IApiResponse<IUserLoginResult>>('/auth/login', data),

  /** 用户注册 */
  register: (data: { phone: string; code: string }) =>
    api.post<any, IApiResponse<IUserLoginResult>>('/auth/register', data),

  /** 发送验证码 */
  sendCode: (phone: string) =>
    api.post<any, IApiResponse<null>>('/auth/send-code', { phone }),

  /** 获取当前用户信息 */
  getProfile: () =>
    api.get<any, IApiResponse<IUserLoginResult>>('/auth/profile'),
};
