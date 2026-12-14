import api from './api';
import type {
  IApiResponse,
  IPaginatedResponse,
  IOrder,
  ICreateOrderDTO,
  IRefundApplyDTO,
  IOrderQuery,
} from '../types/shared';

export const orderService = {
  /** 创建订单 */
  create: (data: ICreateOrderDTO) =>
    api.post<any, IApiResponse<IOrder>>('/orders', data),

  /** 获取订单列表 */
  getList: (params?: IOrderQuery) =>
    api.get<any, IPaginatedResponse<IOrder>>('/orders', { params }),

  /** 获取订单详情 */
  getDetail: (id: number) =>
    api.get<any, IApiResponse<IOrder>>(`/orders/${id}`),

  /** 支付订单
   * 返回 { mode: 'prepay', payParams } 表示需调起 wx.requestPayment
   * 返回 { mode: 'mock', order } 表示后端模拟支付已完成
   */
  pay: (id: number, data: { payMethod: string }) =>
    api.post<any, IApiResponse<any>>(`/orders/${id}/pay`, data),

  /** 支付成功后回调核验（服务端向微信查单后才置为已支付） */
  confirmPay: (id: number) =>
    api.post<any, IApiResponse<IOrder>>(`/orders/${id}/confirm-pay`),

  /** 取消订单 */
  cancel: (id: number) =>
    api.post<any, IApiResponse<IOrder>>(`/orders/${id}/cancel`),

  /** 确认收货 */
  confirm: (id: number) =>
    api.post<any, IApiResponse<IOrder>>(`/orders/${id}/confirm`),

  /** 申请退款 */
  applyRefund: (id: number, data: IRefundApplyDTO) =>
    api.post<any, IApiResponse<IOrder>>(`/orders/${id}/refund`, data),
};
