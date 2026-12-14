import Koa from 'koa';
import { ok } from '../../common/response';
import { BusinessError } from '../../common/errors';

/** 用户-文件上传控制器 */
export class UserUploadController {
  /**
   * POST /api/user/upload
   * 单图上传（在线试衣人像、商品评价图等）
   * 表单字段名：file
   * 返回：{ url }  —— 形如 /uploads/1712xxxx-ab12.jpg（相对路径，前端需拼接 API 主机）
   */
  single: Koa.Middleware = async (ctx) => {
    const fileUrl = ctx.state.fileUrl as string | undefined;
    if (!fileUrl) {
      throw new BusinessError('请选择要上传的图片', 400);
    }
    ctx.body = ok({ url: fileUrl, size: ctx.state.file?.size });
  };
}
