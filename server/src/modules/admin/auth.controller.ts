import Koa from 'koa';
import { prisma } from '../../config';
import { compare, hash } from '../../utils/password';
import { sign } from '../../utils/jwt';
import { ok } from '../../common/response';
import { BusinessError } from '../../common/errors';

/** 管理员认证控制器 */
export class AdminAuthController {
  /** POST /api/admin/auth/login */
  login: Koa.Middleware = async (ctx) => {
    const { username, password } = ctx.request.body as {
      username: string;
      password: string;
    };

    if (!username || !password) {
      throw new BusinessError('用户名和密码不能为空', 400);
    }

    const admin = await prisma.admin.findUnique({ where: { username } });
    if (!admin) {
      throw new BusinessError('用户名或密码错误', 401);
    }

    const isPasswordValid = await compare(password, admin.password);
    if (!isPasswordValid) {
      throw new BusinessError('用户名或密码错误', 401);
    }

    const token = sign({ id: admin.id, role: 'admin' });
    ctx.body = ok({
      token,
      admin: { id: admin.id, username: admin.username, name: admin.name, role: admin.role },
    });
  };

  /** GET /api/admin/auth/profile */
  profile: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const admin = await prisma.admin.findUnique({
      where: { id: userId },
      select: { id: true, username: true, name: true, role: true, createdAt: true },
    });
    if (!admin) {
      throw new BusinessError('管理员不存在', 404);
    }
    ctx.body = ok(admin);
  };

  /** POST /api/admin/auth/change-password */
  changePassword: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { oldPassword, newPassword } = ctx.request.body as {
      oldPassword: string;
      newPassword: string;
    };

    if (!oldPassword || !newPassword) {
      throw new BusinessError('旧密码和新密码不能为空', 400);
    }
    if (newPassword.length < 6) {
      throw new BusinessError('新密码长度不能少于6位', 400);
    }

    const admin = await prisma.admin.findUnique({ where: { id: userId } });
    if (!admin) {
      throw new BusinessError('管理员不存在', 404);
    }

    const isPasswordValid = await compare(oldPassword, admin.password);
    if (!isPasswordValid) {
      throw new BusinessError('旧密码错误', 400);
    }

    const hashedPassword = await hash(newPassword);
    await prisma.admin.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    ctx.body = ok(null, '密码修改成功');
  };
}
