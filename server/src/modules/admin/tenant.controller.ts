import Koa from 'koa';
import { AdminTenantService } from './tenant.service';
import { ok, list } from '../../common/response';
import { parsePagination } from '../../utils/pagination';
import { BusinessError } from '../../common/errors';
import { prisma } from '../../config';

const service = new AdminTenantService();

/** 管理员-租户管理控制器 */
export class AdminTenantController {
  /** GET /api/admin/tenants */
  list: Koa.Middleware = async (ctx) => {
    const { page, pageSize, skip, take } = parsePagination(ctx.query);
    const { status, keyword, auditStatus } = ctx.query as {
      status?: string;
      keyword?: string;
      auditStatus?: string;
    };

    const where: any = {};
    if (status !== undefined && status !== '') {
      const parsed = parseInt(status as string, 10);
      if (!Number.isNaN(parsed)) where.status = parsed;
    }
    if (auditStatus !== undefined && auditStatus !== '') {
      const parsed = parseInt(auditStatus as string, 10);
      if (!Number.isNaN(parsed)) where.auditStatus = parsed;
    }
    if (keyword) {
      where.OR = [
        { name: { contains: keyword } },
        { id: { contains: keyword } },
        { contactName: { contains: keyword } },
        { contactPhone: { contains: keyword } },
      ];
    }

    const [items, total] = await service.list(where, skip, take);
    ctx.body = list(items, total, page, pageSize);
  };

  /** GET /api/admin/tenants/:id */
  detail: Koa.Middleware = async (ctx) => {
    const { id } = ctx.params;
    const tenant = await service.detail(id);
    if (!tenant) {
      throw new BusinessError('租户不存在', 404);
    }
    ctx.body = ok(tenant);
  };

  /** POST /api/admin/tenants/:id/approve */
  approve: Koa.Middleware = async (ctx) => {
    const { id } = ctx.params;
    const tenant = await service.approve(id);
    ctx.body = ok(tenant, '审核通过');
  };

  /** POST /api/admin/tenants/:id/reject */
  reject: Koa.Middleware = async (ctx) => {
    const { id } = ctx.params;
    const { auditRemark, remark } = ctx.request.body as { auditRemark?: string; remark?: string };
    const reason = auditRemark ?? remark;
    if (!reason) {
      throw new BusinessError('请填写驳回原因', 400);
    }
    const tenant = await service.reject(id, reason);
    ctx.body = ok(tenant, '已驳回');
  };

  /** PUT /api/admin/tenants/:id/status */
  updateStatus: Koa.Middleware = async (ctx) => {
    const { id } = ctx.params;
    const { status } = ctx.request.body as { status: number };
    if (status === undefined) {
      throw new BusinessError('请指定状态', 400);
    }
    const tenant = await service.updateStatus(id, status);
    ctx.body = ok(tenant, '状态更新成功');
  };

  /** GET /api/admin/tenants/:tenantId/staff */
  staffList: Koa.Middleware = async (ctx) => {
    const { tenantId } = ctx.params;
    const { page, pageSize, skip, take } = parsePagination(ctx.query);
    const where = { tenantId };
    const [items, total] = await Promise.all([
      prisma.staff.findMany({ where, skip, take, orderBy: { createdAt: 'desc' } }),
      prisma.staff.count({ where }),
    ]);
    ctx.body = list(items, total, page, pageSize);
  };

  /** GET /api/admin/tenants/:tenantId/suppliers */
  supplierList: Koa.Middleware = async (ctx) => {
    const { tenantId } = ctx.params;
    const { page, pageSize, skip, take } = parsePagination(ctx.query);
    const where = { tenantId };
    const [items, total] = await Promise.all([
      prisma.supplier.findMany({ where, skip, take, orderBy: { createdAt: 'desc' } }),
      prisma.supplier.count({ where }),
    ]);
    ctx.body = list(items, total, page, pageSize);
  };

  /** POST /api/admin/tenants/:tenantId/suppliers */
  createSupplier: Koa.Middleware = async (ctx) => {
    const { tenantId } = ctx.params;
    const body = ctx.request.body as {
      name: string;
      contactName: string;
      contactPhone: string;
      address?: string;
    };
    if (!body.name || !body.contactName || !body.contactPhone) {
      throw new BusinessError('供应商名称、联系人和联系电话为必填项', 400);
    }
    const supplier = await prisma.supplier.create({
      data: {
        tenantId,
        name: body.name,
        contactName: body.contactName,
        contactPhone: body.contactPhone,
        address: body.address,
        status: 1,
      },
    });
    ctx.body = ok(supplier, '供应商创建成功');
  };

  /** PUT /api/admin/tenants/:tenantId/suppliers/:supplierId */
  updateSupplier: Koa.Middleware = async (ctx) => {
    const { tenantId, supplierId } = ctx.params;
    const body = ctx.request.body as {
      name?: string;
      contactName?: string;
      contactPhone?: string;
      address?: string;
      status?: number;
    };
    const existing = await prisma.supplier.findFirst({
      where: { id: parseInt(supplierId, 10), tenantId },
    });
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
    const supplier = await prisma.supplier.update({
      where: { id: parseInt(supplierId, 10) },
      data,
    });
    ctx.body = ok(supplier, '供应商更新成功');
  };

  /** PUT /api/admin/tenants/:id/plan */
  updatePlan: Koa.Middleware = async (ctx) => {
    const { id } = ctx.params;
    const { plan } = ctx.request.body as { plan: string };
    if (!plan) {
      throw new BusinessError('请指定套餐类型', 400);
    }
    const validPlans = ['trial', 'free', 'standard', 'premium'];
    if (!validPlans.includes(plan)) {
      throw new BusinessError('无效的套餐类型', 400);
    }
    const tenant = await prisma.tenant.update({
      where: { id },
      data: { plan },
    });
    ctx.body = ok(tenant, '套餐修改成功');
  };
}
