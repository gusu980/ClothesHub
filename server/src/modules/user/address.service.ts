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

    // 逐字段白名单构造，userId 由服务端注入，防止请求体透传注入
    return prisma.$transaction(async (tx) => {
      // 如果设为默认，先取消其他默认
      if (body.isDefault === 1) {
        await tx.address.updateMany({
          where: { userId, isDefault: 1 },
          data: { isDefault: 0 },
        });
      }
      return tx.address.create({
        data: {
          userId,
          name: body.name,
          phone: body.phone,
          province: body.province,
          city: body.city,
          district: body.district,
          detail: body.detail,
          isDefault: body.isDefault ?? 0,
        },
      });
    });
  }

  /** 更新地址 */
  // 注意：入参类型不含 userId，白名单构造时也不会写入 userId（防转移地址归属）
  async update(userId: number, id: number, body: { name?: string; phone?: string; province?: string; city?: string; district?: string; detail?: string; isDefault?: number; userId?: never }) {
    const existing = await prisma.address.findFirst({ where: { id, userId } });
    if (!existing) {
      throw new BusinessError('地址不存在', 404);
    }

    // 逐字段白名单构造更新数据；userId 不允许出现在更新数据中，防止转移地址归属
    const data: { name?: string; phone?: string; province?: string; city?: string; district?: string; detail?: string; isDefault?: number } = {};
    if (body.name !== undefined) data.name = body.name;
    if (body.phone !== undefined) data.phone = body.phone;
    if (body.province !== undefined) data.province = body.province;
    if (body.city !== undefined) data.city = body.city;
    if (body.district !== undefined) data.district = body.district;
    if (body.detail !== undefined) data.detail = body.detail;
    if (body.isDefault !== undefined) data.isDefault = body.isDefault;

    return prisma.$transaction(async (tx) => {
      if (data.isDefault === 1) {
        await tx.address.updateMany({
          where: { userId, isDefault: 1 },
          data: { isDefault: 0 },
        });
      }
      return tx.address.update({ where: { id }, data });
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
