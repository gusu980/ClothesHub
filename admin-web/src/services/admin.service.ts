import api from './api';
import type {
  IApiResponse,
  IAdminLoginPayload,
  IAdminLoginResult,
  IAdminDashboard,
} from '@clotheshub/shared';

export const adminService = {
  /** 管理员登录 */
  login: (data: IAdminLoginPayload) =>
    api.post<any, IApiResponse<IAdminLoginResult>>('/auth/login', data),

  /** 获取管理员看板数据 */
  getDashboard: () =>
    api.get<any, IApiResponse<IAdminDashboard>>('/dashboard'),

  /** 获取当前管理员信息 */
  getProfile: () =>
    api.get<any, IApiResponse<IAdminLoginResult>>('/auth/profile'),

  /** 修改密码 */
  changePassword: (data: { oldPassword: string; newPassword: string }) =>
    api.post<any, IApiResponse<null>>('/auth/change-password', data),
};
