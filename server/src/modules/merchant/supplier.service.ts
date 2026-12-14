import { prisma } from '../../config';
import { BusinessError } from '../../common/errors';

/** 商家-供应商管理服务 */
export class MerchantSupplierService {
  /** 供应商列表 */
  async list(tenantId: string, keyword?: string, skip: number = 0, take: number = 10) {
    const where: any = { tenantId };
    if (keyword) {
      where.OR = [
        { name: { contains: keyword } },
        { contactName: { contains: keyword } },
        { contactPhone: { contains: keyword } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.supplier.findMany({ where, skip, take, orderBy: { createdAt: 'desc' } }),
      prisma.supplier.count({ where }),
    ]);
    return [items, total] as const;
  }

  /** 创建供应商 */
  async create(tenantId: string, body: { name: string; contactName: string; contactPhone: string; address?: string; status?: number }) {
    if (!body.name || !body.contactName || !body.contactPhone) {
      throw new BusinessError('供应商名称、联系人和联系电话为必填项', 400);
    }
    return prisma.supplier.create({
      data: {
        tenantId,
        name: body.name,
        contactName: body.contactName,
        contactPhone: body.contactPhone,
        address: body.address,
        status: body.status ?? 1,
      },
    });
  }

  /** 更新供应商 */
  async update(tenantId: string, id: number, body: { name?: string; contactName?: string; contactPhone?: string; address?: string; status?: number }) {
    const existing = await prisma.supplier.findFirst({ where: { id, tenantId } });
    if (!existing) {
      throw new BusinessError('供应商不存在', 404);
    }
    // 逐字段白名单构造更新数据，防止请求体透传注入（如 tenantId / id）
    const data: { name?: string; contactName?: string; contactPhone?: string; address?: string; status?: number } = {};
    if (body.name !== undefined) data.name = body.name;
    if (body.contactName !== undefined) data.contactName = body.contactName;
    if (body.contactPhone !== undefined) data.contactPhone = body.contactPhone;
    if (body.address !== undefined) data.address = body.address;
    if (body.status !== undefined) data.status = body.status;
    return prisma.supplier.update({
      where: { id },
      data,
    });
  }

  /** 删除供应商 */
  async remove(tenantId: string, id: number) {
    const existing = await prisma.supplier.findFirst({
      where: { id, tenantId },
      include: { stockLogs: true },
    });
    if (!existing) {
      throw new BusinessError('供应商不存在', 404);
    }
    if (existing.stockLogs.length > 0) {
      throw new BusinessError('该供应商有库存流水记录，无法删除', 400);
    }
    await prisma.supplier.delete({ where: { id } });
  }
}
