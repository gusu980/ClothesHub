import api from './api';
import type {
  IApiResponse,
  IFavorite,
} from '../types/shared';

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

  /**
   * 检查是否已收藏
   * 服务端返回 data 为 boolean；历史版本可能返回 { isFavorited }，调用方需做兼容
   */
  check: (productId: number) =>
    api.get<any, IApiResponse<boolean>>(`/favorites/check`, { params: { productId } }),
};
