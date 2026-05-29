import { prisma } from '../../config';
import { BusinessError } from '../../common/errors';

/** 商家-员工管理服务 */
export class MerchantStaffService {
  /** 员工列表 */
  async list(tenantId: string) {
    return prisma.staff.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /** 添加员工 */
  async create(tenantId: string, body: { name: string; phone: string; role?: string; status?: number }) {
    if (!body.name || !body.phone) {
      throw new BusinessError('员工姓名和手机号为必填项', 400);
    }
    return prisma.staff.create({
      data: {
        tenantId,
        name: body.name,
        phone: body.phone,
        role: body.role ?? 'staff',
        status: body.status ?? 1,
      },
    });
  }

  /** 更新员工 */
  async update(tenantId: string, id: number, body: { name?: string; phone?: string; role?: string; status?: number }) {
    const existing = await prisma.staff.findFirst({ where: { id, tenantId } });
    if (!existing) {
      throw new BusinessError('员工不存在', 404);
    }
    return prisma.staff.update({
      where: { id },
      data: body,
    });
  }
}
