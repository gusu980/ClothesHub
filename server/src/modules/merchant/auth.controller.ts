import Koa from 'koa';
import { prisma } from '../../config';
import { compare } from '../../utils/password';
import { sign } from '../../utils/jwt';
import { ok } from '../../common/response';
import { BusinessError } from '../../common/errors';

/** 商家认证控制器 */
export class MerchantAuthController {
  /** POST /api/merchant/auth/login */
  login: Koa.Middleware = async (ctx) => {
    const { tenantId, password } = ctx.request.body as {
      tenantId: string;
      password: string;
    };

    if (!tenantId || !password) {
      throw new BusinessError('商家ID和密码不能为空', 400);
    }

    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) {
      throw new BusinessError('商家ID或密码错误', 401);
    }

    const isPasswordValid = await compare(password, tenant.password);
    if (!isPasswordValid) {
      throw new BusinessError('商家ID或密码错误', 401);
    }

    if (tenant.status !== 1) {
      throw new BusinessError('商家账号未启用，请联系管理员', 403);
    }

    const token = sign({ id: tenant.id, role: 'merchant', tenantId: tenant.id });
    ctx.body = ok({
      token,
      tenant: {
        id: tenant.id,
        name: tenant.name,
        logo: tenant.logo,
        status: tenant.status,
        plan: tenant.plan,
      },
    });
  };

  /** GET /api/merchant/auth/profile */
  profile: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as string;
    const tenantId = ctx.state.tenantId as string;

    // 查询租户信息（商家登录后 user.id 就是 tenantId）
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: {
        id: true,
        name: true,
        logo: true,
        contactName: true,
        contactPhone: true,
        status: true,
        plan: true,
        trialStart: true,
        trialEnd: true,
        createdAt: true,
      },
    });

    if (!tenant) {
      throw new BusinessError('商家信息不存在', 404);
    }

    ctx.body = ok({
      tenant,
    });
  };
}
