import { prisma } from '../../config';
import { BusinessError } from '../../common/errors';

/** 商家-分类管理服务 */
export class MerchantCategoryService {
  /** 分类列表（含子分类树） */
  async list(tenantId: string) {
    return prisma.category.findMany({
      where: { tenantId, parentId: null },
      include: { children: true },
      orderBy: { sort: 'desc' },
    });
  }

  /** 创建分类 */
  async create(tenantId: string, body: { name: string; icon?: string; parentId?: number; sort?: number; status?: number }) {
    if (!body.name) {
      throw new BusinessError('分类名称不能为空', 400);
    }
    return prisma.category.create({
      data: {
        tenantId,
        name: body.name,
        icon: body.icon,
        parentId: body.parentId,
        sort: body.sort ?? 0,
        status: body.status ?? 1,
      },
    });
  }

  /** 更新分类 */
  async update(tenantId: string, id: number, body: { name?: string; icon?: string; sort?: number; status?: number }) {
    const existing = await prisma.category.findFirst({ where: { id, tenantId } });
    if (!existing) {
      throw new BusinessError('分类不存在', 404);
    }
    // 逐字段白名单构造更新数据，防止请求体透传注入（如 tenantId / parentId / id）
    const data: { name?: string; icon?: string; sort?: number; status?: number } = {};
    if (body.name !== undefined) data.name = body.name;
    if (body.icon !== undefined) data.icon = body.icon;
    if (body.sort !== undefined) data.sort = body.sort;
    if (body.status !== undefined) data.status = body.status;
    return prisma.category.update({
      where: { id },
      data,
    });
  }

  /** 删除分类 */
  async remove(tenantId: string, id: number) {
    const existing = await prisma.category.findFirst({
      where: { id, tenantId },
      include: { children: true, products: true },
    });
    if (!existing) {
      throw new BusinessError('分类不存在', 404);
    }
    if (existing.children.length > 0) {
      throw new BusinessError('该分类下有子分类，无法删除', 400);
    }
    if (existing.products.length > 0) {
      throw new BusinessError('该分类下有商品，无法删除', 400);
    }
    await prisma.category.delete({ where: { id } });
  }
}
