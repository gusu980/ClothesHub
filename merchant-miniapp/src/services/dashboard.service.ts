import api from './api';
import type {
  IApiResponse,
  IMerchantDashboard,
} from '@clotheshub/shared';

export const dashboardService = {
  /** 获取商家看板数据 */
  getData: () =>
    api.get<any, IApiResponse<IMerchantDashboard>>('/dashboard'),
};
