/** 租户状态：0待审核/1正常/2已禁用/3到期冻结/4已注销 */
export const TenantStatus = {
  PENDING: 0,
  ACTIVE: 1,
  DISABLED: 2,
  FROZEN: 3,
  CANCELLED: 4,
} as const;
export type TenantStatus = (typeof TenantStatus)[keyof typeof TenantStatus];

/** 审核状态：0待审核/1通过/2驳回 */
export const AuditStatus = {
  PENDING: 0,
  APPROVED: 1,
  REJECTED: 2,
} as const;
export type AuditStatus = (typeof AuditStatus)[keyof typeof AuditStatus];

/** 订单状态 */
export const OrderStatus = {
  PENDING: 'pending',
  PAID: 'paid',
  SHIPPED: 'shipped',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  REFUNDING: 'refunding',
  REFUNDED: 'refunded',
} as const;
export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

/** 号码牌状态：0可用/1已售/2已退 */
export const PlateStatus = {
  AVAILABLE: 0,
  SOLD: 1,
  RETURNED: 2,
} as const;
export type PlateStatus = (typeof PlateStatus)[keyof typeof PlateStatus];

/** 支付状态：0未支付/1已支付/2已退款 */
export const PayStatus = {
  UNPAID: 0,
  PAID: 1,
  REFUNDED: 2,
} as const;
export type PayStatus = (typeof PayStatus)[keyof typeof PayStatus];

/** 优惠券类型 */
export const CouponType = {
  FIXED: 'fixed',
  PERCENT: 'percent',
} as const;
export type CouponType = (typeof CouponType)[keyof typeof CouponType];

/** 用户优惠券状态：0未使用/1已使用/2已过期 */
export const UserCouponStatus = {
  UNUSED: 0,
  USED: 1,
  EXPIRED: 2,
} as const;
export type UserCouponStatus = (typeof UserCouponStatus)[keyof typeof UserCouponStatus];

/** 退款类型 */
export const RefundType = {
  REFUND_ONLY: 'refund_only',
  RETURN_REFUND: 'return_refund',
} as const;
export type RefundType = (typeof RefundType)[keyof typeof RefundType];

/** 退款状态 */
export const RefundStatus = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  COMPLETED: 'completed',
} as const;
export type RefundStatus = (typeof RefundStatus)[keyof typeof RefundStatus];

/** 库存流水类型 */
export const StockLogType = {
  PURCHASE: 'purchase',
  SALE: 'sale',
  RETURN: 'return',
  ADJUST: 'adjust',
  PLATE: 'plate',
} as const;
export type StockLogType = (typeof StockLogType)[keyof typeof StockLogType];

/** 通用启用/禁用状态 */
export const CommonStatus = {
  DISABLED: 0,
  ACTIVE: 1,
} as const;
export type CommonStatus = (typeof CommonStatus)[keyof typeof CommonStatus];

/** 会员等级 */
export const MembershipLevel = {
  NORMAL: 'normal',
  SILVER: 'silver',
  GOLD: 'gold',
  PLATINUM: 'platinum',
} as const;
export type MembershipLevel = (typeof MembershipLevel)[keyof typeof MembershipLevel];

/** 套餐类型 */
export const PlanType = {
  TRIAL: 'trial',
  FREE: 'free',
  STANDARD: 'standard',
  PREMIUM: 'premium',
} as const;
export type PlanType = (typeof PlanType)[keyof typeof PlanType];

/** 支付方式 */
export const PayMethod = {
  WECHAT: 'wechat',
  ALIPAY: 'alipay',
  MOCK: 'mock',
  CASH: 'cash',
} as const;
export type PayMethod = (typeof PayMethod)[keyof typeof PayMethod];

/** 员工角色 */
export const StaffRole = {
  OWNER: 'owner',
  MANAGER: 'manager',
  STAFF: 'staff',
} as const;
export type StaffRole = (typeof StaffRole)[keyof typeof StaffRole];
