import api from './api';
import type {
  IApiResponse,
  IAd,
} from '@clotheshub/shared';

export const adService = {
  /** 获取广告列表 */
  getList: () =>
    api.get<any, IApiResponse<IAd[]>>('/ads'),

  /** 创建广告 */
  create: (data: Partial<IAd>) =>
    api.post<any, IApiResponse<IAd>>('/ads', data),

  /** 更新广告 */
  update: (id: number, data: Partial<IAd>) =>
    api.put<any, IApiResponse<IAd>>(`/ads/${id}`, data),

  /** 暂停/启用广告 */
  updateStatus: (id: number, status: number) =>
    api.put<any, IApiResponse<IAd>>(`/ads/${id}/status`, { status }),

  /** 删除广告 */
  remove: (id: number) =>
    api.delete<any, IApiResponse<null>>(`/ads/${id}`),
};
