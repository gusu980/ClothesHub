import Koa from 'koa';
import { MerchantStaffService } from './staff.service';
import { ok } from '../../common/response';
import { BusinessError } from '../../common/errors';

const service = new MerchantStaffService();

/** 商家-员工管理控制器 */
export class MerchantStaffController {
  /** GET /api/merchant/staff */
  list: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const staff = await service.list(tenantId);
    ctx.body = ok(staff);
  };

  /** POST /api/merchant/staff */
  create: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const body = ctx.request.body as any;
    const staff = await service.create(tenantId, body);
    ctx.body = ok(staff, '员工添加成功');
  };

  /** PUT /api/merchant/staff/:id */
  update: Koa.Middleware = async (ctx) => {
    const tenantId = ctx.state.tenantId as string;
    const { id } = ctx.params;
    const body = ctx.request.body as any;
    const staff = await service.update(tenantId, parseInt(id, 10), body);
    ctx.body = ok(staff, '员工更新成功');
  };
}
