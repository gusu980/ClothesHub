import api from './api';
import type { IPaginatedResponse } from '../types/shared';
import type {
  IApiResponse,
  IActivity,
} from '../types/shared';

export const activityService = {
  /** 获取活动列表 */
  getList: () =>
    api.get<IPaginatedResponse<IActivity>>('/activities'),

  /** 创建活动 */
  create: (data: Partial<IActivity>) =>
    api.post<IApiResponse<IActivity>>('/activities', data),

  /** 更新活动 */
  update: (id: number, data: Partial<IActivity>) =>
    api.put<IApiResponse<IActivity>>(`/activities/${id}`, data),

  /** 推送活动消息 */
  push: (id: number) =>
    api.post<IApiResponse<null>>(`/activities/${id}/push`),
};
