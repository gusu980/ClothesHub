import api from './api';
import type { IApiResponse, ICategory } from '../types/shared';

export const categoryService = {
  /** 分类树（一级 + 二级），跨租户 */
  getTree: (params?: { tenantId?: string }) =>
    api.get<any, IApiResponse<ICategory[]>>('/categories', { params }),

  /** 平铺分类列表（含二级），便于按 id 反查名称 */
  getFlat: (params?: { tenantId?: string }) =>
    api.get<any, IApiResponse<ICategory[]>>('/categories/flat', { params }),
};

/**
 * 把分类树压平成「一级 + 二级」两级列表。
 * 分类页左侧栏按「一级分类 + 其子分类」两级展示，
 * 点击一级分类时应能看到其下所有子分类的商品（后端已支持 categoryId 包含子分类）。
 */
export function flattenCategoryTree(tree: ICategory[]): ICategory[] {
  const out: ICategory[] = [];
  for (const parent of tree || []) {
    out.push(parent);
    for (const child of parent.children || []) {
      out.push({ ...child, parentId: parent.id });
    }
  }
  return out;
}

/** 从分类树里找出某分类的顶级父分类（用于按名取动物图时的兜底） */
export function findParentOf(tree: ICategory[], categoryId: number): ICategory | undefined {
  for (const parent of tree || []) {
    if (parent.id === categoryId) return parent;
    if ((parent.children || []).some((c) => c.id === categoryId)) return parent;
  }
  return undefined;
}
