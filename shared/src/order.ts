import { OrderStatus, RefundType, RefundStatus, PayMethod } from './enums';

/** 订单 */
export interface IOrder {
  id: number;
  orderNo: string;
  tenantId: string;
  userId: number;
  status: OrderStatus;
  totalAmount: number;
  discountAmount: number;
  finalAmount: number;
  payMethod?: PayMethod;
  payTime?: string;
  shipNo?: string;
  shipCompany?: string;
  shipTime?: string;
  completeTime?: string;
  cancelTime?: string;
  cancelReason?: string;
  addressSnapshot?: IAddressSnapshot;
  remark?: string;
  couponId?: number;
  items?: IOrderItem[];
  refund?: IRefund;
  createdAt: string;
  updatedAt: string;
}

/** 订单项 */
export interface IOrderItem {
  id: number;
  orderId: number;
  productId: number;
  skuId: number;
  productName: string;
  skuColor: string;
  skuSize: string;
  unitPrice: number;
  quantity: number;
}

/** 退款 */
export interface IRefund {
  id: number;
  orderId: number;
  type: RefundType;
  reason: string;
  amount: number;
  status: RefundStatus;
  rejectReason?: string;
  createdAt: string;
  updatedAt: string;
}

/** 购物车项 */
export interface ICartItem {
  id: number;
  userId: number;
  productId: number;
  skuId: number;
  quantity: number;
  checked: number;
  product?: import('./product').IProduct;
  sku?: import('./product').IProductSku;
  createdAt: string;
  updatedAt: string;
}

/** 地址快照 */
export interface IAddressSnapshot {
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
}

/** 创建订单 DTO */
export interface ICreateOrderDTO {
  items: ICreateOrderItemDTO[];
  addressId: number;
  couponId?: number;
  remark?: string;
}

/** 创建订单项 DTO */
export interface ICreateOrderItemDTO {
  productId: number;
  skuId: number;
  quantity: number;
}

/** 发货 DTO */
export interface IShipDTO {
  shipNo: string;
  shipCompany: string;
}

/** 申请售后 DTO */
export interface IRefundApplyDTO {
  type: RefundType;
  reason: string;
}
