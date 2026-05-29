import Koa from 'koa';
import { UserAddressService } from './address.service';
import { ok } from '../../common/response';
import { BusinessError } from '../../common/errors';

const service = new UserAddressService();

/** 用户-地址管理控制器 */
export class UserAddressController {
  /** GET /api/user/addresses */
  list: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const addresses = await service.list(userId);
    ctx.body = ok(addresses);
  };

  /** POST /api/user/addresses */
  create: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const body = ctx.request.body as any;
    const address = await service.create(userId, body);
    ctx.body = ok(address, '地址创建成功');
  };

  /** PUT /api/user/addresses/:id */
  update: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { id } = ctx.params;
    const body = ctx.request.body as any;
    const address = await service.update(userId, parseInt(id, 10), body);
    ctx.body = ok(address, '地址更新成功');
  };

  /** DELETE /api/user/addresses/:id */
  remove: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { id } = ctx.params;
    await service.remove(userId, parseInt(id, 10));
    ctx.body = ok(null, '地址已删除');
  };

  /** PUT /api/user/addresses/:id/default */
  setDefault: Koa.Middleware = async (ctx) => {
    const userId = ctx.state.user.id as number;
    const { id } = ctx.params;
    await service.setDefault(userId, parseInt(id, 10));
    ctx.body = ok(null, '已设为默认地址');
  };
}
