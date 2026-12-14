import { prisma } from '../../config';
import { BusinessError } from '../../common/errors';

/** 创建商品请求体 */
interface CreateProductBody {
  name: string;
  categoryId: number;
  price: number;
  originalPrice?: number;
  costPrice?: number;
  mainImage?: string;
  images?: string[];
  description?: string;
  tryonEnabled?: number;
  status?: number;
  skus: Array<{
    color: string;
    size: string;
    price: number;
    stock: number;
  }>;
}

/** 更新商品请求体 */
interface UpdateProductBody {
  name?: string;
  categoryId?: number;
  price?: number;
  originalPrice?: number;
  costPrice?: number;
  mainImage?: string;
  images?: string[];
  description?: string;
  tryonEnabled?: number;
  status?: number;
  skus?: Array<{
    id?: number;
    color: string;
    size: string;
    price: number;
    stock: number;
  }>;
}

/** 商家-商品管理服务 */
export class MerchantProductService {
  /** 商品列表 */
  async list(
    tenantId: string,
    filter: { status?: string; categoryId?: string; keyword?: string },
    skip: number,
    take: number,
  ) {
    const where: any = { tenantId };
    if (filter.status !== undefined && filter.status !== '') {
      const parsed = parseInt(filter.status as string, 10);
      if (!Number.isNaN(parsed)) where.status = parsed;
    }
    if (filter.categoryId) {
      const parsed = parseInt(filter.categoryId, 10);
      if (!Number.isNaN(parsed)) where.categoryId = parsed;
    }
    if (filter.keyword) {
      where.name = { contains: filter.keyword };
    }

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: { category: { select: { id: true, name: true } }, skus: true },
      }),
      prisma.product.count({ where }),
    ]);
    return [items, total] as const;
  }

  /** 创建商品（事务：创建 Product + SKU + 入库流水） */
  async create(tenantId: string, body: CreateProductBody) {
    if (!body.name || !body.categoryId || body.price === undefined) {
      throw new BusinessError('商品名称、分类和价格为必填项', 400);
    }
    if (!body.skus || body.skus.length === 0) {
      throw new BusinessError('至少需要一个 SKU', 400);
    }

    return prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          tenantId,
          name: body.name,
          categoryId: body.categoryId,
          price: body.price,
          originalPrice: body.originalPrice,
          costPrice: body.costPrice,
          mainImage: body.mainImage,
          images: body.images ? JSON.stringify(body.images) : undefined,
          description: body.description,
          tryonEnabled: body.tryonEnabled ?? 0,
          status: body.status ?? 1,
          skus: {
            create: body.skus.map((sku) => ({
              color: sku.color,
              size: sku.size,
              price: sku.price,
              stock: sku.stock,
            })),
          },
        },
        include: { skus: true },
      });

      // 为每个 SKU 创建入库流水
      for (const sku of product.skus) {
        if (sku.stock > 0) {
          await tx.stockLog.create({
            data: {
              tenantId,
              productId: product.id,
              skuId: sku.id,
              type: 'purchase',
              quantity: sku.stock,
              remark: '商品创建时初始入库',
            },
          });
        }
      }

      return product;
    });
  }

  /** 商品详情 */
  async detail(tenantId: string, id: number) {
    return prisma.product.findFirst({
      where: { id, tenantId },
      include: {
        category: { select: { id: true, name: true } },
        skus: true,
        reviews: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: { user: { select: { id: true, nickname: true, avatar: true } } },
        },
      },
    });
  }

  /** 更新商品 */
  async update(tenantId: string, id: number, body: UpdateProductBody) {
    const existing = await prisma.product.findFirst({ where: { id, tenantId } });
    if (!existing) {
      throw new BusinessError('商品不存在', 404);
    }

    return prisma.$transaction(async (tx) => {
      const updateData: any = {};
      if (body.name !== undefined) updateData.name = body.name;
      if (body.categoryId !== undefined) updateData.categoryId = body.categoryId;
      if (body.price !== undefined) updateData.price = body.price;
      if (body.originalPrice !== undefined) updateData.originalPrice = body.originalPrice;
      if (body.costPrice !== undefined) updateData.costPrice = body.costPrice;
      if (body.mainImage !== undefined) updateData.mainImage = body.mainImage;
      if (body.images !== undefined) updateData.images = JSON.stringify(body.images);
      if (body.description !== undefined) updateData.description = body.description;
      if (body.tryonEnabled !== undefined) updateData.tryonEnabled = body.tryonEnabled;
      if (body.status !== undefined) updateData.status = body.status;

      const product = await tx.product.update({
        where: { id },
        data: updateData,
      });

      // 处理 SKU 更新
      if (body.skus) {
        // 水平越权防护：body.skus[].id 必须属于当前租户的当前商品
        const skuIds = body.skus.map((s) => s.id).filter((sid): sid is number => !!sid);
        if (skuIds.length > 0) {
          const owned = await tx.productSku.findMany({
            where: { id: { in: skuIds }, productId: id, product: { tenantId } },
            select: { id: true },
          });
          const ownedIds = new Set(owned.map((s) => s.id));
          for (const sid of skuIds) {
            if (!ownedIds.has(sid)) {
              throw new BusinessError('SKU 不存在或不属于当前商品', 403);
            }
          }
        }

        for (const sku of body.skus) {
          if (sku.id) {
            // 更新已有 SKU（已校验归属，productId 不变）
            await tx.productSku.update({
              where: { id: sku.id },
              data: {
                color: sku.color,
                size: sku.size,
                price: sku.price,
                stock: sku.stock,
              },
            });
          } else {
            // 创建新 SKU：productId 固定为当前商品 id，不接受请求体传入
            await tx.productSku.create({
              data: {
                productId: id,
                color: sku.color,
                size: sku.size,
                price: sku.price,
                stock: sku.stock,
              },
            });
          }
        }
      }

      return product;
    });
  }

  /** 删除商品（软删除：下架） */
  async remove(tenantId: string, id: number) {
    const existing = await prisma.product.findFirst({ where: { id, tenantId } });
    if (!existing) {
      throw new BusinessError('商品不存在', 404);
    }

    await prisma.product.update({
      where: { id },
      data: { status: 0 },
    });
  }

  /** 更新商品状态（上下架） */
  async updateStatus(tenantId: string, id: number, status: number) {
    const existing = await prisma.product.findFirst({ where: { id, tenantId } });
    if (!existing) {
      throw new BusinessError('商品不存在', 404);
    }
    return prisma.product.update({
      where: { id },
      data: { status },
    });
  }
}
