import api from './api';
import type {
  IApiResponse,
  IPaginatedResponse,
  IProduct,
  IProductQuery,
} from '@clotheshub/shared';

export const productService = {
  /** 获取商品列表 */
  getList: (params?: IProductQuery) =>
    api.get<any, IPaginatedResponse<IProduct>>('/products', { params }),

  /** 获取商品详情 */
  getDetail: (id: number) =>
    api.get<any, IApiResponse<IProduct>>(`/products/${id}`),

  /** 搜索商品 */
  search: (params: { keyword: string; page?: number; pageSize?: number }) =>
    api.get<any, IPaginatedResponse<IProduct>>('/products/search', { params }),
};
