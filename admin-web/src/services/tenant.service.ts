import { request } from './api';
import type {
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
} from '../types/shared';

export const tenantService = {
  /** 获取租户列表 */
  getList: (params?: ITenantQuery) =>
    request<IPaginatedResponse<ITenant>['data']>({ method: 'get', url: '/tenants', params }),

  /** 获取租户详情 */
  getDetail: (id: string) =>
    request<ITenant>({ method: 'get', url: `/tenants/${id}` }),

  /** 审核通过 */
  approve: (id: string) =>
    request<ITenant>({ method: 'post', url: `/tenants/${id}/approve` }),

  /** 审核驳回 */
  reject: (id: string, data: IRejectTenantDTO) =>
    request<ITenant>({ method: 'post', url: `/tenants/${id}/reject`, data }),

  /** 修改租户状态 */
  updateStatus: (id: string, data: IUpdateTenantStatusDTO) =>
    request<ITenant>({ method: 'put', url: `/tenants/${id}/status`, data }),

  /** 获取租户员工列表 */
  getStaffList: (tenantId: string) =>
    request<IStaff[]>({ method: 'get', url: `/tenants/${tenantId}/staff` }),

  /** 获取租户供应商列表 */
  getSupplierList: (tenantId: string) =>
    request<ISupplier[]>({ method: 'get', url: `/tenants/${tenantId}/suppliers` }),

  /** 创建供应商 */
  createSupplier: (tenantId: string, data: ICreateSupplierDTO) =>
    request<ISupplier>({ method: 'post', url: `/tenants/${tenantId}/suppliers`, data }),

  /** 更新供应商 */
  updateSupplier: (tenantId: string, supplierId: number, data: IUpdateSupplierDTO) =>
    request<ISupplier>({ method: 'put', url: `/tenants/${tenantId}/suppliers/${supplierId}`, data }),

  /** 获取套餐列表 */
  getPlans: () =>
    request<PlanType[]>({ method: 'get', url: '/plans' }),

  /** 修改租户套餐 */
  updatePlan: (id: string, plan: PlanType) =>
    request<ITenant>({ method: 'put', url: `/tenants/${id}/plan`, data: { plan } }),
};

