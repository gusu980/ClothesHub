import api from './api';
import type { IPaginatedResponse } from '../types/shared';
import type {
  IApiResponse,
  IAd,
} from '../types/shared';

export const adService = {
  /** 获取广告列表 */
  getList: () =>
    api.get<IPaginatedResponse<IAd>>('/ads'),

  /** 创建广告 */
  create: (data: Partial<IAd>) =>
    api.post<IApiResponse<IAd>>('/ads', data),

  /** 更新广告 */
  update: (id: number, data: Partial<IAd>) =>
    api.put<IApiResponse<IAd>>(`/ads/${id}`, data),

  /** 暂停/启用广告 */
  updateStatus: (id: number, status: number) =>
    api.put<IApiResponse<IAd>>(`/ads/${id}/status`, { status }),

  /** 删除广告 */
  remove: (id: number) =>
    api.delete<IApiResponse<null>>(`/ads/${id}`),
};
