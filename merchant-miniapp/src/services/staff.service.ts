import api from './api';

export const staffService = {
  /** 获取员工列表 */
  getList: () =>
    api.get('/staff'),

  /** 创建员工 */
  create: (data: { name: string; phone: string; role: string }) =>
    api.post('/staff', data),

  /** 更新员工 */
  update: (id: number, data: { name?: string; phone?: string; role?: string; status?: number }) =>
    api.put(`/staff/${id}`, data),

  /** 删除员工 */
  remove: (id: number) =>
    api.delete(`/staff/${id}`),
};