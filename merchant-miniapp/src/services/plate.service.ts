import api from './api';
import type {
  IApiResponse,
  INumberPlate,
  IGeneratePlatesDTO,
} from '@clotheshub/shared';

export const plateService = {
  /** 获取号码牌列表 */
  getList: (params?: { productId?: number; status?: number }) =>
    api.get<any, IApiResponse<INumberPlate[]>>('/plates', { params }),

  /** 生成号码牌 */
  generate: (data: IGeneratePlatesDTO) =>
    api.post<any, IApiResponse<INumberPlate[]>>('/plates/generate', data),

  /** 作废号码牌 */
  invalidate: (id: number) =>
    api.put<any, IApiResponse<INumberPlate>>(`/plates/${id}/invalidate`),
};
