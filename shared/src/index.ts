// Enums（运行时值，使用普通 export）
export {
  TenantStatus,
  AuditStatus,
  OrderStatus,
  PlateStatus,
  PayStatus,
  CouponType,
  UserCouponStatus,
  RefundType,
  RefundStatus,
  StockLogType,
  CommonStatus,
  MembershipLevel,
  PlanType,
  PayMethod,
  StaffRole,
} from './enums';

// Product types
export type {
  ICategory,
  IProduct,
  IProductSku,
  ICreateProductDTO,
  IUpdateProductDTO,
  ICreateSkuDTO,
  ICreateCategoryDTO,
  IUpdateCategoryDTO,
} from './product';

// Order types
export type {
  IOrder,
  IOrderItem,
  IRefund,
  ICartItem,
  IAddressSnapshot,
  ICreateOrderDTO,
  ICreateOrderItemDTO,
  IShipDTO,
  IRefundApplyDTO,
} from './order';

// Tenant types
export type {
  ITenant,
  IStaff,
  ISupplier,
  ICreateSupplierDTO,
  IUpdateSupplierDTO,
  IUpdateTenantStatusDTO,
  IRejectTenantDTO,
} from './tenant';

// User types
export type {
  IUser,
  IAddress,
  IFavorite,
  ICoupon,
  IUserCoupon,
  IReview,
  ICreateAddressDTO,
  IUpdateAddressDTO,
  ICreateReviewDTO,
} from './user';

// Inventory types
export type {
  INumberPlate,
  IStockLog,
  IStockInDTO,
  IStockOutDTO,
  IGeneratePlatesDTO,
} from './inventory';

// POS types
export type {
  IPOSOrder,
  IPOSOrderItem,
  IPOSScanResult,
  IPOSCheckoutDTO,
  IPOSCheckoutItemDTO,
  IPOSScanDTO,
} from './pos';

// API types
export type {
  IApiResponse,
  IPaginatedData,
  IPaginatedResponse,
  IPaginationQuery,
  ITenantQuery,
  IProductQuery,
  IStockLogQuery,
  IOrderQuery,
  IAdminDashboard,
  IMerchantDashboard,
  IHomeData,
  IBanner,
  IAd,
  IActivity,
  IAnnouncement,
  ITryonResult,
} from './api';

// Auth types
export type {
  IAdminLoginPayload,
  IMerchantLoginPayload,
  IUserLoginPayload,
  IAdminLoginResult,
  IMerchantLoginResult,
  IUserLoginResult,
  ITokenPayload,
} from './auth';
