import api from './api';
import type {
  IApiResponse,
  IPaginatedResponse,
  ITenant,
  IStaff,
  ISupplier,
  ICreateSupplierDTO,
  IUpdateSupplierDTO,
  IUpdateTenantStatusDTO,
  IRejectTenantDTO,
  ITenantQuery,
  PlanType,
} from '@clotheshub/shared';

export const tenantService = {
  /** 获取租户列表 */
  getList: (params?: ITenantQuery) =>
    api.get<any, IPaginatedResponse<ITenant>>('/tenants', { params }),

  /** 获取租户详情 */
  getDetail: (id: string) =>
    api.get<any, IApiResponse<ITenant>>(`/tenants/${id}`),

  /** 审核通过 */
  approve: (id: string) =>
    api.post<any, IApiResponse<ITenant>>(`/tenants/${id}/approve`),

  /** 审核驳回 */
  reject: (id: string, data: IRejectTenantDTO) =>
    api.post<any, IApiResponse<ITenant>>(`/tenants/${id}/reject`, data),

  /** 修改租户状态 */
  updateStatus: (id: string, data: IUpdateTenantStatusDTO) =>
    api.put<any, IApiResponse<ITenant>>(`/tenants/${id}/status`, data),

  /** 获取租户员工列表 */
  getStaffList: (tenantId: string) =>
    api.get<any, IApiResponse<IStaff[]>>(`/tenants/${tenantId}/staff`),

  /** 获取租户供应商列表 */
  getSupplierList: (tenantId: string) =>
    api.get<any, IApiResponse<ISupplier[]>>(`/tenants/${tenantId}/suppliers`),

  /** 创建供应商 */
  createSupplier: (tenantId: string, data: ICreateSupplierDTO) =>
    api.post<any, IApiResponse<ISupplier>>(`/tenants/${tenantId}/suppliers`, data),

  /** 更新供应商 */
  updateSupplier: (tenantId: string, supplierId: number, data: IUpdateSupplierDTO) =>
    api.put<any, IApiResponse<ISupplier>>(`/tenants/${tenantId}/suppliers/${supplierId}`, data),

  /** 获取套餐列表 */
  getPlans: () =>
    api.get<any, IApiResponse<PlanType[]>>('/plans'),

  /** 修改租户套餐 */
  updatePlan: (id: string, plan: PlanType) =>
    api.put<any, IApiResponse<ITenant>>(`/tenants/${id}/plan`, { plan }),
};
