import { TenantStatus, AuditStatus, PlanType, CommonStatus } from './enums';

/** 租户 */
export interface ITenant {
  id: string;
  name: string;
  logo?: string;
  contactName: string;
  contactPhone: string;
  licenseImage?: string;
  idCardImage?: string;
  description?: string;
  status: TenantStatus;
  auditStatus: AuditStatus;
  auditRemark?: string;
  auditedAt?: string;
  plan: PlanType;
  trialStart?: string;
  trialEnd?: string;
  createdAt: string;
  updatedAt: string;
}

/** 员工 */
export interface IStaff {
  id: number;
  tenantId: string;
  name: string;
  phone: string;
  role: string;
  status: CommonStatus;
  createdAt: string;
  updatedAt: string;
}

/** 供应商 */
export interface ISupplier {
  id: number;
  tenantId: string;
  name: string;
  contactName: string;
  contactPhone: string;
  address?: string;
  status: CommonStatus;
  createdAt: string;
  updatedAt: string;
}

/** 创建供应商 DTO */
export interface ICreateSupplierDTO {
  name: string;
  contactName: string;
  contactPhone: string;
  address?: string;
}

/** 更新供应商 DTO */
export interface IUpdateSupplierDTO {
  name?: string;
  contactName?: string;
  contactPhone?: string;
  address?: string;
  status?: CommonStatus;
}

/** 修改租户状态 DTO */
export interface IUpdateTenantStatusDTO {
  status: TenantStatus;
}

/** 审核驳回 DTO */
export interface IRejectTenantDTO {
  remark: string;
}
