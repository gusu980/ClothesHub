import { prisma } from '../../config';
import { BusinessError } from '../../common/errors';

/** 生成号码牌请求体 */
interface GeneratePlateBody {
  productId: number;
  skuId: number;
  count: number;
}

/** 商家-号码牌管理服务 */
export class MerchantPlateService {
  /** 号码牌列表 */
  async list(
    tenantId: string,
    filter: { status?: string; productId?: string },
    skip: number,
    take: number,
  ) {
    const where: any = { tenantId };
    if (filter.status !== undefined && filter.status !== '') {
      where.status = parseInt(filter.status as string, 10);
    }
    if (filter.productId) {
      where.productId = parseInt(filter.productId, 10);
    }

    const [items, total] = await Promise.all([
      prisma.numberPlate.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          product: { select: { id: true, name: true, mainImage: true } },
          sku: { select: { id: true, color: true, size: true } },
        },
      }),
      prisma.numberPlate.count({ where }),
    ]);
    return [items, total] as const;
  }

  /** 批量生成号码牌（事务） */
  async generate(tenantId: string, body: GeneratePlateBody) {
    const sku = await prisma.productSku.findFirst({
      where: { id: body.skuId, product: { tenantId, id: body.productId } },
    });
    if (!sku) {
      throw new BusinessError('SKU 不存在', 404);
    }

    // 查询当前已有的最大序号
    const existingPlates = await prisma.numberPlate.findMany({
      where: { tenantId, productId: body.productId, skuId: body.skuId },
      select: { plateCode: true },
      orderBy: { createdAt: 'desc' },
    });

    let maxSeq = 0;
    for (const p of existingPlates) {
      const parts = p.plateCode.split(':');
      const seq = parseInt(parts[parts.length - 1], 10);
      if (seq > maxSeq) maxSeq = seq;
    }

    return prisma.$transaction(async (tx) => {
      const plates = [];
      for (let i = 1; i <= body.count; i++) {
        const seq = String(maxSeq + i).padStart(3, '0');
        const plateCode = `${tenantId}:${body.productId}:${body.skuId}:${seq}`;
        const plate = await tx.numberPlate.create({
          data: {
            tenantId,
            plateCode,
            productId: body.productId,
            skuId: body.skuId,
            status: 0,
          },
        });
        plates.push(plate);
      }
      return plates;
    });
  }

  /** 扫码查询号码牌信息 */
  async scan(tenantId: string, plateCode: string) {
    const plate = await prisma.numberPlate.findUnique({
      where: { plateCode },
      include: {
        product: { select: { id: true, name: true, mainImage: true, price: true } },
        sku: { select: { id: true, color: true, size: true, price: true, stock: true } },
      },
    });
    if (!plate || plate.tenantId !== tenantId) {
      throw new BusinessError('号码牌不存在', 404);
    }
    return plate;
  }

  /** 作废号码牌 */
  async invalidate(tenantId: string, id: number) {
    const plate = await prisma.numberPlate.findFirst({
      where: { id, tenantId },
    });
    if (!plate) {
      throw new BusinessError('号码牌不存在', 404);
    }
    if (plate.status === 1) {
      throw new BusinessError('已售号码牌不能作废', 400);
    }
    if (plate.status === 2) {
      throw new BusinessError('号码牌已作废', 400);
    }
    return prisma.numberPlate.update({
      where: { id },
      data: { status: 2 },
    });
  }
}
