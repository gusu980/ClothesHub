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
} from '@clotheshub/shared';

export const productService = {
  /** 获取商品列表 */
  getList: (params?: IProductQuery) =>
    api.get<any, IPaginatedResponse<IProduct>>('/products', { params }),

  /** 获取商品详情 */
  getDetail: (id: number) =>
    api.get<any, IApiResponse<IProduct>>(`/products/${id}`),

  /** 创建商品 */
  create: (data: ICreateProductDTO) =>
    api.post<any, IApiResponse<IProduct>>('/products', data),

  /** 更新商品 */
  update: (id: number, data: IUpdateProductDTO) =>
    api.put<any, IApiResponse<IProduct>>(`/products/${id}`, data),

  /** 删除商品 */
  remove: (id: number) =>
    api.delete<any, IApiResponse<null>>(`/products/${id}`),

  /** 上架/下架商品 */
  updateStatus: (id: number, status: number) =>
    api.put<any, IApiResponse<IProduct>>(`/products/${id}/status`, { status }),

  /** 获取分类列表 */
  getCategories: () =>
    api.get<any, IApiResponse<ICategory[]>>('/categories'),

  /** 创建分类 */
  createCategory: (data: ICreateCategoryDTO) =>
    api.post<any, IApiResponse<ICategory>>('/categories', data),

  /** 更新分类 */
  updateCategory: (id: number, data: IUpdateCategoryDTO) =>
    api.put<any, IApiResponse<ICategory>>(`/categories/${id}`, data),
};
