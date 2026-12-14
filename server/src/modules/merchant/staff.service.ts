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
    // 逐字段白名单构造更新数据，防止请求体透传注入（如 tenantId / id）
    const data: { name?: string; phone?: string; role?: string; status?: number } = {};
    if (body.name !== undefined) data.name = body.name;
    if (body.phone !== undefined) data.phone = body.phone;
    if (body.role !== undefined) data.role = body.role;
    if (body.status !== undefined) data.status = body.status;
    return prisma.staff.update({
      where: { id },
      data,
    });
  }
}
