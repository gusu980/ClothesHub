import api from './api';
import type {
  IApiResponse,
  IHomeData,
  IBanner,
  IActivity,
} from '../types/shared';

export const homeService = {
  /** 获取首页数据 */
  getData: () =>
    api.get<any, IApiResponse<IHomeData>>('/home'),

  /** 获取 Banner 列表 */
  getBanners: () =>
    api.get<any, IApiResponse<IBanner[]>>('/banners'),

  /** 获取活动列表 */
  getActivities: () =>
    api.get<any, IApiResponse<IActivity[]>>('/activities'),
};
