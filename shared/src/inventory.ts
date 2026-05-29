import { PlateStatus, StockLogType } from './enums';

/** 号码牌 */
export interface INumberPlate {
  id: number;
  tenantId: string;
  plateCode: string;
  productId: number;
  skuId: number;
  status: PlateStatus;
  product?: import('./product').IProduct;
  sku?: import('./product').IProductSku;
  createdAt: string;
  updatedAt: string;
}

/** 库存流水 */
export interface IStockLog {
  id: number;
  tenantId: string;
  productId: number;
  skuId: number;
  type: StockLogType;
  quantity: number;
  remark?: string;
  supplierId?: number;
  createdAt: string;
}

/** 入库 DTO */
export interface IStockInDTO {
  productId: number;
  skuId: number;
  quantity: number;
  supplierId?: number;
  remark?: string;
}

/** 出库 DTO */
export interface IStockOutDTO {
  productId: number;
  skuId: number;
  quantity: number;
  remark?: string;
}

/** 生成号码牌 DTO */
export interface IGeneratePlatesDTO {
  productId: number;
  skuId: number;
  quantity: number;
}
