import { prisma } from '../../config';

/** 管理员-租户管理服务 */
export class AdminTenantService {
  /** 租户列表 */
  async list(where: any, skip: number, take: number) {
    const [items, total] = await Promise.all([
      prisma.tenant.findMany({ where, skip, take, orderBy: { createdAt: 'desc' } }),
      prisma.tenant.count({ where }),
    ]);
    return [items, total] as const;
  }

  /** 租户详情 */
  async detail(id: string) {
    return prisma.tenant.findUnique({
      where: { id },
      include: {
        products: { select: { id: true } },
        orders: { select: { id: true } },
        staff: { select: { id: true } },
      },
    });
  }

  /** 审核通过 */
  async approve(id: string) {
    return prisma.tenant.update({
      where: { id },
      data: {
        status: 1,
        auditStatus: 1,
        auditedAt: new Date(),
        trialStart: new Date(),
        trialEnd: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      },
    });
  }

  /** 审核驳回 */
  async reject(id: string, auditRemark: string) {
    return prisma.tenant.update({
      where: { id },
      data: {
        status: 0,
        auditStatus: 2,
        auditRemark,
      },
    });
  }

  /** 修改租户状态 */
  async updateStatus(id: string, status: number) {
    return prisma.tenant.update({
      where: { id },
      data: { status },
    });
  }
}
