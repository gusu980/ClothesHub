import { prisma } from '../../config';
import { BusinessError } from '../../common/errors';

/** 用户-地址管理服务 */
export class UserAddressService {
  /** 地址列表 */
  async list(userId: number) {
    return prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { id: 'desc' }],
    });
  }

  /** 创建地址 */
  async create(userId: number, body: { name: string; phone: string; province: string; city: string; district: string; detail: string; isDefault?: number }) {
    if (!body.name || !body.phone || !body.province || !body.city || !body.district || !body.detail) {
      throw new BusinessError('请填写完整的地址信息', 400);
    }

    return prisma.$transaction(async (tx) => {
      // 如果设为默认，先取消其他默认
      if (body.isDefault === 1) {
        await tx.address.updateMany({
          where: { userId, isDefault: 1 },
          data: { isDefault: 0 },
        });
      }
      return tx.address.create({
        data: { userId, ...body },
      });
    });
  }

  /** 更新地址 */
  async update(userId: number, id: number, body: { name?: string; phone?: string; province?: string; city?: string; district?: string; detail?: string; isDefault?: number }) {
    const existing = await prisma.address.findFirst({ where: { id, userId } });
    if (!existing) {
      throw new BusinessError('地址不存在', 404);
    }

    return prisma.$transaction(async (tx) => {
      if (body.isDefault === 1) {
        await tx.address.updateMany({
          where: { userId, isDefault: 1 },
          data: { isDefault: 0 },
        });
      }
      return tx.address.update({ where: { id }, data: body });
    });
  }

  /** 删除地址 */
  async remove(userId: number, id: number) {
    const existing = await prisma.address.findFirst({ where: { id, userId } });
    if (!existing) {
      throw new BusinessError('地址不存在', 404);
    }
    await prisma.address.delete({ where: { id } });
  }

  /** 设为默认 */
  async setDefault(userId: number, id: number) {
    const existing = await prisma.address.findFirst({ where: { id, userId } });
    if (!existing) {
      throw new BusinessError('地址不存在', 404);
    }

    return prisma.$transaction(async (tx) => {
      await tx.address.updateMany({
        where: { userId, isDefault: 1 },
        data: { isDefault: 0 },
      });
      await tx.address.update({
        where: { id },
        data: { isDefault: 1 },
      });
    });
  }
}
