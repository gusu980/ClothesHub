import api from './api';
import type {
  IApiResponse,
  IUserLoginPayload,
  IUserLoginResult,
} from '../types/shared';

export const authService = {
  /**
   * 微信登录（首选）
   * @param loginCode wx.login() 返回的 code，服务端换取 openid（身份主键）
   * @param phoneCode <button open-type="getPhoneNumber"> 返回的 code，可选，用于绑定手机号
   */
  wechatLogin: (data: { loginCode?: string; phoneCode?: string }) =>
    api.post<any, IApiResponse<IUserLoginResult>>('/auth/wechat-login', data),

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
