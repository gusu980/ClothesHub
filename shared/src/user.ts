import { MembershipLevel, UserCouponStatus, CouponType, CommonStatus } from './enums';

/** 用户 */
export interface IUser {
  id: number;
  phone?: string;
  nickname?: string;
  avatar?: string;
  membership: MembershipLevel;
  tryonCredits: number;
  tenantId?: string;
  createdAt: string;
  updatedAt: string;
}

/** 收货地址 */
export interface IAddress {
  id: number;
  userId: number;
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  isDefault: number;
}

/** 收藏 */
export interface IFavorite {
  id: number;
  userId: number;
  productId: number;
  createdAt: string;
}

/** 优惠券 */
export interface ICoupon {
  id: number;
  tenantId: string;
  name: string;
  type: CouponType;
  value: number;
  minAmount: number;
  totalCount: number;
  usedCount: number;
  startTime: string;
  endTime: string;
  status: CommonStatus;
  createdAt: string;
  updatedAt: string;
}

/** 用户优惠券 */
export interface IUserCoupon {
  id: number;
  userId: number;
  couponId: number;
  status: UserCouponStatus;
  usedAt?: string;
  coupon?: ICoupon;
  createdAt: string;
}

/** 评价 */
export interface IReview {
  id: number;
  userId: number;
  productId: number;
  orderId: number;
  rating: number;
  content?: string;
  images?: string[];
  user?: IUser;
  createdAt: string;
}

/** 创建地址 DTO */
export interface ICreateAddressDTO {
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  isDefault?: number;
}

/** 更新地址 DTO */
export interface IUpdateAddressDTO {
  name?: string;
  phone?: string;
  province?: string;
  city?: string;
  district?: string;
  detail?: string;
  isDefault?: number;
}

/** 创建评价 DTO */
export interface ICreateReviewDTO {
  productId: number;
  orderId: number;
  rating: number;
  content?: string;
  images?: string[];
}
