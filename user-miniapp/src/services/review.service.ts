import api from './api';
import type {
  IApiResponse,
  IReview,
  ICreateReviewDTO,
} from '@clotheshub/shared';

export const reviewService = {
  /** 获取商品评价列表 */
  getList: (productId: number, params?: { page?: number; pageSize?: number }) =>
    api.get<any, IApiResponse<IReview[]>>(`/products/${productId}/reviews`, { params }),

  /** 创建评价 */
  create: (data: ICreateReviewDTO) =>
    api.post<any, IApiResponse<IReview>>('/reviews', data),
};
