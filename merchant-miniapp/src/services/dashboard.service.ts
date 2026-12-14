import api from './api';
import type {
  IApiResponse,
  IMerchantDashboard,
} from '../types/shared';

export const dashboardService = {
  /** 获取商家看板数据 */
  getData: () =>
    api.get<IApiResponse<IMerchantDashboard>>('/dashboard'),
};
