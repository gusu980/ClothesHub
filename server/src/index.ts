import Koa from 'koa';
import cors from '@koa/cors';
import bodyParser from 'koa-bodyparser';
import serve from 'koa-static';
import helmetMiddleware from 'helmet';
import path from 'path';
import { errorMiddleware } from './middleware/error';
import { loginRateLimit } from './middleware/rateLimit';
import { env } from './config';

// ---- Admin 路由 ----
import { adminAuthRouter } from './modules/admin/auth.route';
import { adminTenantRouter } from './modules/admin/tenant.route';
import { adminDashboardRouter } from './modules/admin/dashboard.route';
import { adminPlanRouter } from './modules/admin/plan.route';

// ---- Merchant 路由 ----
import { merchantAuthRouter } from './modules/merchant/auth.route';
import { merchantProductRouter } from './modules/merchant/product.route';
import { merchantCategoryRouter } from './modules/merchant/category.route';
import { merchantInventoryRouter } from './modules/merchant/inventory.route';
import { merchantPlateRouter } from './modules/merchant/plate.route';
import { merchantPOSRouter } from './modules/merchant/pos.route';
import { merchantOrderRouter } from './modules/merchant/order.route';
import { merchantSupplierRouter } from './modules/merchant/supplier.route';
import { merchantAdRouter } from './modules/merchant/ad.route';
import { merchantActivityRouter } from './modules/merchant/activity.route';
import { merchantStaffRouter } from './modules/merchant/staff.route';
import { merchantDashboardRouter } from './modules/merchant/dashboard.route';

// ---- User 路由 ----
import { userAuthRouter } from './modules/user/auth.route';
import { userProductRouter } from './modules/user/product.route';
import { userCartRouter } from './modules/user/cart.route';
import { userOrderRouter } from './modules/user/order.route';
import { userAddressRouter } from './modules/user/address.route';
import { userFavoriteRouter } from './modules/user/favorite.route';
import { userCouponRouter } from './modules/user/coupon.route';
import { userReviewRouter } from './modules/user/review.route';
import { userHomeRouter } from './modules/user/home.route';
import { userBannerRouter } from './modules/user/banner.route';
import { userActivityRouter } from './modules/user/activity.route';
import { userTryonRouter } from './modules/user/tryon.route';
import { userCategoryRouter } from './modules/user/category.route';
import { userUploadRouter } from './modules/user/upload.route';

const app = new Koa();

// ---- 全局中间件 ----
// 安全响应头（CSP/X-Content-Type-Options/X-Frame-Options 等）。
// 纯 API 服务无 HTML 输出，CSP 用 default-src 'none' 最严格。
// helmet 是 Connect 风格中间件（req,res,next），用适配层桥接进 Koa。
const securityHeaders = helmetMiddleware({
  contentSecurityPolicy: {
    directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // uploads 图片需被小程序/管理端跨域加载
});
app.use(async (ctx, next) => {
  await new Promise<void>((resolve, reject) => {
    securityHeaders(ctx.req, ctx.res, (err?: unknown) => (err ? reject(err) : resolve()));
  });
  await next();
});

// CORS：生产环境仅放行 ADMIN_ORIGIN / MERCHANT_ORIGIN 白名单（逗号分隔可配多个），
// 开发环境保持 origin: true 便于本地联调
const CORS_WHITELIST = [
  process.env.ADMIN_ORIGIN,
  process.env.MERCHANT_ORIGIN,
]
  .flatMap((v) => (v || '').split(','))
  .map((v) => v.trim())
  .filter(Boolean);

app.use(cors({
  origin: (ctx) => {
    if (process.env.NODE_ENV !== 'production') {
      return ctx.headers.origin || '*';
    }
    const origin = ctx.headers.origin || '';
    // 不在白名单内则不回写 Access-Control-Allow-Origin，浏览器将拦截跨域响应
    return CORS_WHITELIST.includes(origin) ? origin : '';
  },
  credentials: true,
}));
app.use(bodyParser({ jsonLimit: '1mb', enableTypes: ['json', 'form'] }));
app.use(errorMiddleware);

// 登录暴力破解防护：按 IP+路径 限流（仅命中 /auth/login 与 /auth/send-code）
app.use(loginRateLimit);

// 静态文件服务：uploads 目录
// Koa 2 的 app.use() 只接受一个中间件，没有路径前缀重载，
// 因此先把 /uploads/xxx 重写为 /xxx，再交给 koa-static 从 uploads 根目录取文件。
app.use(async (ctx, next) => {
  if (ctx.path.startsWith('/uploads/')) {
    ctx.path = ctx.path.replace(/^\/uploads/, '');
  }
  await next();
});
app.use(serve(path.resolve(process.cwd(), env.UPLOAD_DIR)));

// ---- 路由挂载 ----

// Admin
app.use(adminAuthRouter.routes());
app.use(adminAuthRouter.allowedMethods());
app.use(adminTenantRouter.routes());
app.use(adminTenantRouter.allowedMethods());
app.use(adminDashboardRouter.routes());
app.use(adminDashboardRouter.allowedMethods());
app.use(adminPlanRouter.routes());
app.use(adminPlanRouter.allowedMethods());

// Merchant
app.use(merchantAuthRouter.routes());
app.use(merchantAuthRouter.allowedMethods());
app.use(merchantProductRouter.routes());
app.use(merchantProductRouter.allowedMethods());
app.use(merchantCategoryRouter.routes());
app.use(merchantCategoryRouter.allowedMethods());
app.use(merchantInventoryRouter.routes());
app.use(merchantInventoryRouter.allowedMethods());
app.use(merchantPlateRouter.routes());
app.use(merchantPlateRouter.allowedMethods());
app.use(merchantPOSRouter.routes());
app.use(merchantPOSRouter.allowedMethods());
app.use(merchantOrderRouter.routes());
app.use(merchantOrderRouter.allowedMethods());
app.use(merchantSupplierRouter.routes());
app.use(merchantSupplierRouter.allowedMethods());
app.use(merchantAdRouter.routes());
app.use(merchantAdRouter.allowedMethods());
app.use(merchantActivityRouter.routes());
app.use(merchantActivityRouter.allowedMethods());
app.use(merchantStaffRouter.routes());
app.use(merchantStaffRouter.allowedMethods());
app.use(merchantDashboardRouter.routes());
app.use(merchantDashboardRouter.allowedMethods());

// User
app.use(userAuthRouter.routes());
app.use(userAuthRouter.allowedMethods());
app.use(userProductRouter.routes());
app.use(userProductRouter.allowedMethods());
app.use(userCartRouter.routes());
app.use(userCartRouter.allowedMethods());
app.use(userOrderRouter.routes());
app.use(userOrderRouter.allowedMethods());
app.use(userAddressRouter.routes());
app.use(userAddressRouter.allowedMethods());
app.use(userFavoriteRouter.routes());
app.use(userFavoriteRouter.allowedMethods());
app.use(userCouponRouter.routes());
app.use(userCouponRouter.allowedMethods());
app.use(userReviewRouter.routes());
app.use(userReviewRouter.allowedMethods());
app.use(userHomeRouter.routes());
app.use(userHomeRouter.allowedMethods());
app.use(userBannerRouter.routes());
app.use(userBannerRouter.allowedMethods());
app.use(userActivityRouter.routes());
app.use(userActivityRouter.allowedMethods());
app.use(userTryonRouter.routes());
app.use(userTryonRouter.allowedMethods());
app.use(userCategoryRouter.routes());
app.use(userCategoryRouter.allowedMethods());
app.use(userUploadRouter.routes());
app.use(userUploadRouter.allowedMethods());

// 健康检查
app.use(async (ctx) => {
  if (ctx.path === '/health' || ctx.path === '/') {
    ctx.body = { code: 0, data: { status: 'ok', timestamp: new Date().toISOString() }, message: 'success' };
  }
});

// ---- 启动 ----
app.listen(env.PORT, () => {
  console.log(`🚀 ClothesHub API Server running on http://localhost:${env.PORT}`);
  console.log(`📋 API Base: http://localhost:${env.PORT}/api`);
  // 不打印默认账号密码（防止日志泄露凭据），仅提示存在默认管理员
  console.log(`🔑 如已初始化数据库，默认管理员账号已创建，请尽快修改默认密码`);
});

export default app;
