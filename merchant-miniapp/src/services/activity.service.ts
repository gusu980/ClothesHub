import api from './api';
import type {
  IApiResponse,
  IActivity,
} from '@clotheshub/shared';

export const activityService = {
  /** 获取活动列表 */
  getList: () =>
    api.get<any, IApiResponse<IActivity[]>>('/activities'),

  /** 创建活动 */
  create: (data: Partial<IActivity>) =>
    api.post<any, IApiResponse<IActivity>>('/activities', data),

  /** 更新活动 */
  update: (id: number, data: Partial<IActivity>) =>
    api.put<any, IApiResponse<IActivity>>(`/activities/${id}`, data),

  /** 推送活动消息 */
  push: (id: number) =>
    api.post<any, IApiResponse<null>>(`/activities/${id}/push`),
};
