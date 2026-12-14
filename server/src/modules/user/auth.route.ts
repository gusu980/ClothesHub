import Router from 'koa-router';
import { authMiddleware, requireAuth, requireRole } from '../../middleware/auth';
import { UserAuthController } from './auth.controller';

const router = new Router({ prefix: '/api/user/auth' });
const controller = new UserAuthController();

// 公开路由（无需认证）
router.post('/register', controller.register);
router.post('/login', controller.login);
router.post('/wechat-login', controller.wechatLogin);
router.post('/send-code', controller.sendCode);

// 需要认证的路由
router.use(authMiddleware, requireAuth, requireRole('user'));
router.get('/profile', controller.profile);

export const userAuthRouter = router;
