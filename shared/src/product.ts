import { CommonStatus } from './enums';

/** 商品分类 */
export interface ICategory {
  id: number;
  tenantId: string;
  name: string;
  icon?: string;
  parentId?: number;
  sort: number;
  status: CommonStatus;
  children?: ICategory[];
  createdAt: string;
  updatedAt: string;
}

/** 商品 */
export interface IProduct {
  id: number;
  tenantId: string;
  name: string;
  categoryId: number;
  price: number;
  originalPrice?: number;
  costPrice?: number;
  mainImage?: string;
  images?: string[];
  description?: string;
  tryonEnabled: number;
  status: CommonStatus;
  soldCount: number;
  skus?: IProductSku[];
  category?: ICategory;
  createdAt: string;
  updatedAt: string;
}

/** 商品 SKU */
export interface IProductSku {
  id: number;
  productId: number;
  color: string;
  size: string;
  price: number;
  stock: number;
  version: number;
  createdAt: string;
  updatedAt: string;
}

/** 创建商品 DTO */
export interface ICreateProductDTO {
  name: string;
  categoryId: number;
  price: number;
  originalPrice?: number;
  costPrice?: number;
  mainImage?: string;
  images?: string[];
  description?: string;
  tryonEnabled?: number;
  skus: ICreateSkuDTO[];
}

/** 编辑商品 DTO */
export interface IUpdateProductDTO {
  name?: string;
  categoryId?: number;
  price?: number;
  originalPrice?: number;
  costPrice?: number;
  mainImage?: string;
  images?: string[];
  description?: string;
  tryonEnabled?: number;
  status?: CommonStatus;
  skus?: ICreateSkuDTO[];
}

/** 创建 SKU DTO */
export interface ICreateSkuDTO {
  color: string;
  size: string;
  price: number;
  stock: number;
}

/** 创建分类 DTO */
export interface ICreateCategoryDTO {
  name: string;
  icon?: string;
  parentId?: number;
  sort?: number;
}

/** 更新分类 DTO */
export interface IUpdateCategoryDTO {
  name?: string;
  icon?: string;
  parentId?: number;
  sort?: number;
  status?: CommonStatus;
}
