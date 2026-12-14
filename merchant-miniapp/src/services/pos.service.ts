import api from './api';
import type { IPaginatedResponse } from '../types/shared';
import type {
  IApiResponse,
  IPOSOrder,
  IPOSScanResult,
  IPOSCheckoutDTO,
  IPOSScanDTO,
} from '../types/shared';

export const posService = {
  /** 扫码查询号码牌 */
  scan: (data: IPOSScanDTO) =>
    api.post<IApiResponse<IPOSScanResult>>('/pos/scan', data),

  /** POS 结算收银 */
  checkout: (data: IPOSCheckoutDTO) =>
    api.post<IApiResponse<IPOSOrder>>('/pos/checkout', data),

  /** 获取 POS 订单列表 */
  getOrders: (params?: { page?: number; pageSize?: number }) =>
    api.get<IPaginatedResponse<IPOSOrder>>('/pos/orders', { params }),

  /** POS 订单退款 */
  refund: (id: number) =>
    api.post<IApiResponse<IPOSOrder>>(`/pos/${id}/refund`),
};
