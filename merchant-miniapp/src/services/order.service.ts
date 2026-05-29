import api from './api';
import type {
  IApiResponse,
  IPaginatedResponse,
  IOrder,
  IShipDTO,
  IRefundApplyDTO,
  IOrderQuery,
} from '@clotheshub/shared';

export const orderService = {
  /** 获取订单列表 */
  getList: (params?: IOrderQuery) =>
    api.get<any, IPaginatedResponse<IOrder>>('/orders', { params }),

  /** 获取订单详情 */
  getDetail: (id: number) =>
    api.get<any, IApiResponse<IOrder>>(`/orders/${id}`),

  /** 发货 */
  ship: (id: number, data: IShipDTO) =>
    api.post<any, IApiResponse<IOrder>>(`/orders/${id}/ship`, data),

  /** 同意退款 */
  approveRefund: (id: number) =>
    api.post<any, IApiResponse<IOrder>>(`/orders/${id}/refund/approve`),

  /** 驳回退款 */
  rejectRefund: (id: number, data: IRefundApplyDTO) =>
    api.post<any, IApiResponse<IOrder>>(`/orders/${id}/refund/reject`, data),
};
