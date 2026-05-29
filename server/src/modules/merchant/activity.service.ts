import { prisma } from '../../config';
import { BusinessError } from '../../common/errors';

/** 商家-活动管理服务 */
export class MerchantActivityService {
  /** 活动列表 */
  async list(tenantId: string, skip: number = 0, take: number = 10) {
    const [items, total] = await Promise.all([
      prisma.activity.findMany({ where: { tenantId }, skip, take, orderBy: { createdAt: 'desc' } }),
      prisma.activity.count({ where: { tenantId } }),
    ]);
    return [items, total] as const;
  }

  /** 创建活动 */
  async create(tenantId: string, body: { name: string; type: string; config: any; pushStatus?: number; status?: number; startTime: string; endTime: string }) {
    if (!body.name || !body.type) {
      throw new BusinessError('活动名称和类型为必填项', 400);
    }
    return prisma.activity.create({
      data: {
        tenantId,
        name: body.name,
        type: body.type,
        config: body.config ? JSON.stringify(body.config) : {},
        pushStatus: body.pushStatus ?? 0,
        status: body.status ?? 1,
        startTime: new Date(body.startTime),
        endTime: new Date(body.endTime),
      },
    });
  }

  /** 更新活动 */
  async update(tenantId: string, id: number, body: { name?: string; type?: string; config?: any; pushStatus?: number; status?: number; startTime?: string; endTime?: string }) {
    const existing = await prisma.activity.findFirst({ where: { id, tenantId } });
    if (!existing) {
      throw new BusinessError('活动不存在', 404);
    }
    const updateData: any = { ...body };
    if (body.config) updateData.config = JSON.stringify(body.config);
    if (body.startTime) updateData.startTime = new Date(body.startTime);
    if (body.endTime) updateData.endTime = new Date(body.endTime);
    return prisma.activity.update({ where: { id }, data: updateData });
  }

  /** 删除活动 */
  async remove(tenantId: string, id: number) {
    const existing = await prisma.activity.findFirst({ where: { id, tenantId } });
    if (!existing) {
      throw new BusinessError('活动不存在', 404);
    }
    await prisma.activity.delete({ where: { id } });
  }

  /** 推送活动消息 */
  async push(tenantId: string, id: number) {
    const existing = await prisma.activity.findFirst({ where: { id, tenantId } });
    if (!existing) {
      throw new BusinessError('活动不存在', 404);
    }
    if (existing.pushStatus === 1) {
      throw new BusinessError('活动已推送，请勿重复推送', 400);
    }
    // 标记活动为已推送（实际推送可后续对接微信订阅消息）
    const updated = await prisma.activity.update({
      where: { id },
      data: { pushStatus: 1 },
    });
    return updated;
  }
}
