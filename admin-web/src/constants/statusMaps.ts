/** 统一的状态/套餐标签映射（label + antd Tag color），供各页面复用，避免重复定义 */

/** 租户状态映射 */
export const TenantStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: '待审核', color: 'processing' },
  1: { label: '正常', color: 'success' },
  2: { label: '已禁用', color: 'error' },
  3: { label: '到期冻结', color: 'warning' },
  4: { label: '已注销', color: 'default' },
};

/** 审核状态映射 */
export const AuditStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: '待审核', color: 'processing' },
  1: { label: '已通过', color: 'success' },
  2: { label: '已驳回', color: 'error' },
};

/** 套餐映射 */
export const PlanMap: Record<string, { label: string; color: string }> = {
  trial: { label: '试用版', color: 'blue' },
  free: { label: '免费版', color: 'green' },
  standard: { label: '标准版', color: 'purple' },
  premium: { label: '高级版', color: 'gold' },
};