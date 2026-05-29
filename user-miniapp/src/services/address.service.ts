import api from './api';
import type {
  IApiResponse,
  IAddress,
  ICreateAddressDTO,
  IUpdateAddressDTO,
} from '@clotheshub/shared';

export const addressService = {
  /** 获取地址列表 */
  getList: () =>
    api.get<any, IApiResponse<IAddress[]>>('/addresses'),

  /** 创建地址 */
  create: (data: ICreateAddressDTO) =>
    api.post<any, IApiResponse<IAddress>>('/addresses', data),

  /** 更新地址 */
  update: (id: number, data: IUpdateAddressDTO) =>
    api.put<any, IApiResponse<IAddress>>(`/addresses/${id}`, data),

  /** 删除地址 */
  remove: (id: number) =>
    api.delete<any, IApiResponse<null>>(`/addresses/${id}`),

  /** 设为默认地址 */
  setDefault: (id: number) =>
    api.put<any, IApiResponse<IAddress>>(`/addresses/${id}/default`),
};
