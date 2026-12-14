import { prisma } from '../../config';
import { UserCategoryService } from './category.service';

const categoryService = new UserCategoryService();

/** 用户-商品服务 */
export class UserProductService {
  /** 商品列表（仅上架商品） */
  async list(
    filter: { categoryId?: string; tenantId?: string; sortBy?: string; sortOrder?: string },
    skip: number,
    take: number,
  ) {
    const where: any = { status: 1 };
    if (filter.categoryId) {
      const categoryId = parseInt(filter.categoryId, 10);
      if (!Number.isNaN(categoryId)) {
        // 一级分类时同时包含其子分类的商品（点「女装」应看到裙装/裤装/上装/外套）
        const ids = await categoryService.descendantIds(categoryId);
        where.categoryId = { in: ids };
      }
    }
    if (filter.tenantId) {
      where.tenantId = filter.tenantId;
    }

    const orderBy: any = {};
    if (filter.sortBy === 'price') {
      orderBy.price = filter.sortOrder === 'asc' ? 'asc' : 'desc';
    } else if (filter.sortBy === 'soldCount') {
      orderBy.soldCount = 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take,
        orderBy,
        include: { skus: true, category: { select: { id: true, name: true } } },
      }),
      prisma.product.count({ where }),
    ]);
    return [items, total] as const;
  }

  /** 搜索商品 */
  async search(keyword: string, skip: number, take: number) {
    const where = {
      status: 1,
      name: { contains: keyword },
    };
    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take,
        orderBy: { soldCount: 'desc' },
        include: { skus: true, category: { select: { id: true, name: true } } },
      }),
      prisma.product.count({ where }),
    ]);
    return [items, total] as const;
  }

  /** 商品详情 */
  async detail(id: number) {
    return prisma.product.findFirst({
      where: { id, status: 1 },
      include: {
        skus: true,
        category: { select: { id: true, name: true } },
        reviews: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: { user: { select: { id: true, nickname: true, avatar: true } } },
        },
      },
    });
  }

  /** 商品评价列表 */
  async reviews(productId: number, skip: number, take: number) {
    const where = { productId };
    const [items, total] = await Promise.all([
      prisma.review.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { id: true, nickname: true, avatar: true } } },
      }),
      prisma.review.count({ where }),
    ]);
    return [items, total] as const;
  }
}
