import api from './api';
import type {
  IApiResponse,
  ICartItem,
} from '../types/shared';

export const cartService = {
  /** 获取购物车列表 */
  getList: () =>
    api.get<any, IApiResponse<ICartItem[]>>('/cart'),

  /** 添加到购物车 */
  add: (data: { productId: number; skuId: number; quantity: number }) =>
    api.post<any, IApiResponse<ICartItem>>('/cart', data),

  /** 更新购物车项数量/勾选态（服务端 PUT /cart/:id 接受 quantity 与 checked，见 server cart.service.ts） */
  update: (id: number, data: { quantity?: number; checked?: number }) =>
    api.put<any, IApiResponse<ICartItem>>(`/cart/${id}`, data),

  /** 删除购物车项 */
  remove: (id: number) =>
    api.delete<any, IApiResponse<null>>(`/cart/${id}`),
};
