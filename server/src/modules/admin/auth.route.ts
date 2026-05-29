import Router from 'koa-router';
import { authMiddleware, requireAuth, requireRole } from '../../middleware/auth';
import { AdminAuthController } from './auth.controller';

const router = new Router({ prefix: '/api/admin/auth' });
const controller = new AdminAuthController();

router.post('/login', controller.login);
router.use(authMiddleware, requireAuth, requireRole('admin'));
router.get('/profile', controller.profile);
router.post('/change-password', controller.changePassword);

export const adminAuthRouter = router;
