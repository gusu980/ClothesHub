import { PayStatus, PayMethod } from './enums';

/** POS 订单 */
export interface IPOSOrder {
  id: number;
  tenantId: string;
  orderNo: string;
  totalAmount: number;
  discountAmount: number;
  finalAmount: number;
  payMethod: PayMethod;
  payStatus: PayStatus;
  items?: IPOSOrderItem[];
  createdAt: string;
  updatedAt: string;
}

/** POS 订单项 */
export interface IPOSOrderItem {
  id: number;
  posOrderId: number;
  plateId?: number;
  productId: number;
  skuId: number;
  productName: string;
  skuColor: string;
  skuSize: string;
  price: number;
  quantity: number;
}

/** POS 扫码结果 */
export interface IPOSScanResult {
  plate: import('./inventory').INumberPlate;
  product: import('./product').IProduct;
}

/** POS 结算 DTO */
export interface IPOSCheckoutDTO {
  items: IPOSCheckoutItemDTO[];
  payMethod: PayMethod;
  discountAmount?: number;
}

/** POS 结算项 DTO */
export interface IPOSCheckoutItemDTO {
  plateId?: number;
  productId: number;
  skuId: number;
  productName: string;
  skuColor: string;
  skuSize: string;
  price: number;
  quantity: number;
}

/** POS 扫码 DTO */
export interface IPOSScanDTO {
  plateCode: string;
}
