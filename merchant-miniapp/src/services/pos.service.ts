import api from './api';
import type {
  IApiResponse,
  IPOSOrder,
  IPOSScanResult,
  IPOSCheckoutDTO,
  IPOSScanDTO,
} from '@clotheshub/shared';

export const posService = {
  /** 扫码查询号码牌 */
  scan: (data: IPOSScanDTO) =>
    api.post<any, IApiResponse<IPOSScanResult>>('/pos/scan', data),

  /** POS 结算收银 */
  checkout: (data: IPOSCheckoutDTO) =>
    api.post<any, IApiResponse<IPOSOrder>>('/pos/checkout', data),

  /** 获取 POS 订单列表 */
  getOrders: (params?: { page?: number; pageSize?: number }) =>
    api.get<any, IApiResponse<IPOSOrder[]>>('/pos/orders', { params }),

  /** POS 订单退款 */
  refund: (id: number) =>
    api.post<any, IApiResponse<IPOSOrder>>(`/pos/${id}/refund`),
};
