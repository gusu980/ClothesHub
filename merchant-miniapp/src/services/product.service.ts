import api from './api';
import type {
  IApiResponse,
  IPaginatedResponse,
  IProduct,
  ICategory,
  ICreateProductDTO,
  IUpdateProductDTO,
  IProductQuery,
  ICreateCategoryDTO,
  IUpdateCategoryDTO,
} from '../types/shared';

export const productService = {
  /** 获取商品列表 */
  getList: (params?: IProductQuery) =>
    api.get<IPaginatedResponse<IProduct>>('/products', { params }),

  /** 获取商品详情 */
  getDetail: (id: number) =>
    api.get<IApiResponse<IProduct>>(`/products/${id}`),

  /** 创建商品 */
  create: (data: ICreateProductDTO) =>
    api.post<IApiResponse<IProduct>>('/products', data),

  /** 更新商品 */
  update: (id: number, data: IUpdateProductDTO) =>
    api.put<IApiResponse<IProduct>>(`/products/${id}`, data),

  /** 删除商品 */
  remove: (id: number) =>
    api.delete<IApiResponse<null>>(`/products/${id}`),

  /** 上架/下架商品 */
  updateStatus: (id: number, status: number) =>
    api.put<IApiResponse<IProduct>>(`/products/${id}/status`, { status }),

  /** 获取分类列表 */
  getCategories: () =>
    api.get<IApiResponse<ICategory[]>>('/categories'),

  /** 创建分类 */
  createCategory: (data: ICreateCategoryDTO) =>
    api.post<IApiResponse<ICategory>>('/categories', data),

  /** 更新分类 */
  updateCategory: (id: number, data: IUpdateCategoryDTO) =>
    api.put<IApiResponse<ICategory>>(`/categories/${id}`, data),
};
