import api from './api';
import type { IPaginatedResponse } from '../types/shared';
import type {
  IApiResponse,
  ISupplier,
  ICreateSupplierDTO,
  IUpdateSupplierDTO,
} from '../types/shared';

export const supplierService = {
  /** 获取供应商列表 */
  getList: () =>
    api.get<IPaginatedResponse<ISupplier>>('/suppliers'),

  /** 创建供应商 */
  create: (data: ICreateSupplierDTO) =>
    api.post<IApiResponse<ISupplier>>('/suppliers', data),

  /** 更新供应商 */
  update: (id: number, data: IUpdateSupplierDTO) =>
    api.put<IApiResponse<ISupplier>>(`/suppliers/${id}`, data),

  /** 删除供应商 */
  remove: (id: number) =>
    api.delete<IApiResponse<null>>(`/suppliers/${id}`),
};
