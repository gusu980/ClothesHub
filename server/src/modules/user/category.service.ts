import { prisma } from '../../config';

/**
 * 用户端分类服务
 *
 * 用户端是多租户商城（同一平台下多个商家），因此分类跨租户返回，
 * 按 parentId === null 取一级分类并挂上 children，结构与商家端一致。
 */
export class UserCategoryService {
  /**
   * 分类树（仅启用状态）
   * @param tenantId 可选，按租户过滤
   */
  async tree(tenantId?: string) {
    const where: any = { status: 1, parentId: null };
    if (tenantId) where.tenantId = tenantId;

    const parents = await prisma.category.findMany({
      where,
      include: {
        children: {
          where: { status: 1 },
          orderBy: { sort: 'desc' },
        },
      },
      orderBy: [{ sort: 'desc' }, { id: 'asc' }],
    });

    return parents;
  }

  /**
   * 平铺列表（含二级），便于前端按 id 反查
   */
  async flat(tenantId?: string) {
    const where: any = { status: 1 };
    if (tenantId) where.tenantId = tenantId;
    return prisma.category.findMany({
      where,
      orderBy: [{ sort: 'desc' }, { id: 'asc' }],
    });
  }

  /**
   * 取分类及其所有子孙分类 id
   * 用于「点一级分类看到其下全部子分类商品」
   */
  async descendantIds(categoryId: number): Promise<number[]> {
    const ids = [categoryId];
    const children = await prisma.category.findMany({
      where: { parentId: categoryId, status: 1 },
      select: { id: true },
    });
    ids.push(...children.map((c) => c.id));
    return ids;
  }
}
