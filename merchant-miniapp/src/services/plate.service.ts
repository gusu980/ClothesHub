import api from './api';
import type { IPaginatedResponse } from '../types/shared';
import type {
  IApiResponse,
  INumberPlate,
  IGeneratePlatesDTO,
} from '../types/shared';

export const plateService = {
  /** 获取号码牌列表 */
  getList: (params?: { productId?: number; status?: number }) =>
    api.get<IPaginatedResponse<INumberPlate>>('/plates', { params }),

  /** 生成号码牌 */
  generate: (data: IGeneratePlatesDTO) =>
    api.post<IApiResponse<INumberPlate[]>>('/plates/generate', data),

  /** 作废号码牌 */
  invalidate: (id: number) =>
    api.put<IApiResponse<INumberPlate>>(`/plates/${id}/invalidate`),
};
