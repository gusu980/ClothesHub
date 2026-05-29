import api from './api';
import type {
  IApiResponse,
  IPaginatedResponse,
  IStockLog,
  IStockInDTO,
  IStockOutDTO,
  IStockLogQuery,
} from '@clotheshub/shared';

export const inventoryService = {
  /** 获取库存流水列表 */
  getLogs: (params?: IStockLogQuery) =>
    api.get<any, IPaginatedResponse<IStockLog>>('/inventory/logs', { params }),

  /** 入库 */
  stockIn: (data: IStockInDTO) =>
    api.post<any, IApiResponse<IStockLog>>('/inventory/stock-in', data),

  /** 出库 */
  stockOut: (data: IStockOutDTO) =>
    api.post<any, IApiResponse<IStockLog>>('/inventory/stock-out', data),

  /** 获取库存概览（各 SKU 当前库存） */
  getStockOverview: () =>
    api.get<any, IApiResponse<unknown[]>>('/inventory/overview'),
};
