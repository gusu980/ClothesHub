import api from './api';
import type {
  IApiResponse,
  IFavorite,
} from '@clotheshub/shared';

export const favoriteService = {
  /** 获取收藏列表 */
  getList: () =>
    api.get<any, IApiResponse<IFavorite[]>>('/favorites'),

  /** 添加收藏 */
  add: (productId: number) =>
    api.post<any, IApiResponse<IFavorite>>('/favorites', { productId }),

  /** 取消收藏 */
  remove: (productId: number) =>
    api.delete<any, IApiResponse<null>>(`/favorites/${productId}`),

  /** 检查是否已收藏 */
  check: (productId: number) =>
    api.get<any, IApiResponse<boolean>>(`/favorites/check`, { params: { productId } }),
};
