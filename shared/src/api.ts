/** 统一 API 响应格式 */
export interface IApiResponse<T> {
  code: number;
  data: T;
  message: string;
}

/** 分页数据 */
export interface IPaginatedData<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

/** 分页响应 */
export type IPaginatedResponse<T> = IApiResponse<IPaginatedData<T>>;

/** 分页查询参数 */
export interface IPaginationQuery {
  page?: number;
  pageSize?: number;
}

/** 租户列表查询参数 */
export interface ITenantQuery extends IPaginationQuery {
  status?: number;
  auditStatus?: number;
  keyword?: string;
}

/** 商品列表查询参数 */
export interface IProductQuery extends IPaginationQuery {
  keyword?: string;
  status?: number;
  categoryId?: number;
}

/** 库存流水查询参数 */
export interface IStockLogQuery extends IPaginationQuery {
  type?: string;
  productId?: number;
}

/** 订单列表查询参数 */
export interface IOrderQuery extends IPaginationQuery {
  status?: string;
}

/** 管理员看板数据 */
export interface IAdminDashboard {
  totalTenants: number;
  totalGmv: number;
  activeUsers: number;
  pendingAudit: number;
}

/** 商家看板数据 */
export interface IMerchantDashboard {
  totalProducts: number;
  activeProducts: number;
  todayOrders: number;
  totalRevenue: number;
  lowStock: number;
}

/** 首页数据 */
export interface IHomeData {
  banners: IBanner[];
  hotProducts: import('./product').IProduct[];
  newProducts: import('./product').IProduct[];
  recommendProducts?: import('./product').IProduct[];
}

/** 广告/Banner */
export interface IBanner {
  id: number;
  title: string;
  imageUrl?: string;
  linkUrl?: string;
}

/** 广告 */
export interface IAd {
  id: number;
  tenantId: string;
  title: string;
  type: string;
  position?: string;
  imageUrl?: string;
  linkUrl?: string;
  status: number;
  startTime: string;
  endTime: string;
  createdAt: string;
  updatedAt: string;
}

/** 活动 */
export interface IActivity {
  id: number;
  tenantId: string;
  name: string;
  type: string;
  config: Record<string, unknown>;
  pushStatus: number;
  status: number;
  startTime: string;
  endTime: string;
  createdAt: string;
  updatedAt: string;
}

/** 公告 */
export interface IAnnouncement {
  id: number;
  title: string;
  content: string;
  status: number;
  createdAt: string;
  updatedAt: string;
}

/** 试衣结果 */
export interface ITryonResult {
  success: boolean;
  resultImage?: string;
  processingTime?: number;
  message?: string;
}
