import api from './api';
import type {
  IApiResponse,
  ISupplier,
  ICreateSupplierDTO,
  IUpdateSupplierDTO,
} from '@clotheshub/shared';

export const supplierService = {
  /** 获取供应商列表 */
  getList: () =>
    api.get<any, IApiResponse<ISupplier[]>>('/suppliers'),

  /** 创建供应商 */
  create: (data: ICreateSupplierDTO) =>
    api.post<any, IApiResponse<ISupplier>>('/suppliers', data),

  /** 更新供应商 */
  update: (id: number, data: IUpdateSupplierDTO) =>
    api.put<any, IApiResponse<ISupplier>>(`/suppliers/${id}`, data),

  /** 删除供应商 */
  remove: (id: number) =>
    api.delete<any, IApiResponse<null>>(`/suppliers/${id}`),
};
