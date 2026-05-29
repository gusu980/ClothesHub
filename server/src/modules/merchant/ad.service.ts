import { prisma } from '../../config';
import { BusinessError } from '../../common/errors';

/** 商家-广告管理服务 */
export class MerchantAdService {
  /** 广告列表 */
  async list(tenantId: string, skip: number = 0, take: number = 10) {
    const [items, total] = await Promise.all([
      prisma.ad.findMany({ where: { tenantId }, skip, take, orderBy: { createdAt: 'desc' } }),
      prisma.ad.count({ where: { tenantId } }),
    ]);
    return [items, total] as const;
  }

  /** 创建广告 */
  async create(tenantId: string, body: { title: string; type: string; position?: string; imageUrl?: string; linkUrl?: string; status?: number; startTime: string; endTime: string }) {
    if (!body.title || !body.type) {
      throw new BusinessError('广告标题和类型为必填项', 400);
    }
    return prisma.ad.create({
      data: {
        tenantId,
        title: body.title,
        type: body.type,
        position: body.position,
        imageUrl: body.imageUrl,
        linkUrl: body.linkUrl,
        status: body.status ?? 1,
        startTime: new Date(body.startTime),
        endTime: new Date(body.endTime),
      },
    });
  }

  /** 更新广告 */
  async update(tenantId: string, id: number, body: { title?: string; type?: string; position?: string; imageUrl?: string; linkUrl?: string; status?: number; startTime?: string; endTime?: string }) {
    const existing = await prisma.ad.findFirst({ where: { id, tenantId } });
    if (!existing) {
      throw new BusinessError('广告不存在', 404);
    }
    const updateData: any = { ...body };
    if (body.startTime) updateData.startTime = new Date(body.startTime);
    if (body.endTime) updateData.endTime = new Date(body.endTime);
    return prisma.ad.update({ where: { id }, data: updateData });
  }

  /** 删除广告 */
  async remove(tenantId: string, id: number) {
    const existing = await prisma.ad.findFirst({ where: { id, tenantId } });
    if (!existing) {
      throw new BusinessError('广告不存在', 404);
    }
    await prisma.ad.delete({ where: { id } });
  }

  /** 更新广告状态（暂停/启用） */
  async updateStatus(tenantId: string, id: number, status: number) {
    const existing = await prisma.ad.findFirst({ where: { id, tenantId } });
    if (!existing) {
      throw new BusinessError('广告不存在', 404);
    }
    return prisma.ad.update({
      where: { id },
      data: { status },
    });
  }
}
