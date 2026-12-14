import { request } from './api';
import type {
  IAdminLoginPayload,
  IAdminLoginResult,
  IAdminDashboard,
} from '../types/shared';

export const adminService = {
  /** 管理员登录 */
  login: (data: IAdminLoginPayload) =>
    request<IAdminLoginResult>({ method: 'post', url: '/auth/login', data }),

  /** 获取管理员看板数据 */
  getDashboard: () =>
    request<IAdminDashboard>({ method: 'get', url: '/dashboard' }),

  /** 获取当前管理员信息 */
  getProfile: () =>
    request<IAdminLoginResult>({ method: 'get', url: '/auth/profile' }),

  /** 修改密码 */
  changePassword: (data: { oldPassword: string; newPassword: string }) =>
    request<null>({ method: 'post', url: '/auth/change-password', data }),
};