import api from './api';

export const staffService = {
  /** 获取员工列表 */
  getList: () =>
    api.get<any, any>('/staff'),

  /** 创建员工 */
  create: (data: { name: string; phone: string; role: string }) =>
    api.post<any, any>('/staff', data),

  /** 更新员工 */
  update: (id: number, data: { name?: string; phone?: string; role?: string; status?: number }) =>
    api.put<any, any>(`/staff/${id}`, data),

  /** 删除员工 */
  remove: (id: number) =>
    api.delete<any, any>(`/staff/${id}`),
};
