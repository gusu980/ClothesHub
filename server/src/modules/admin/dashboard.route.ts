import Router from 'koa-router';
import { authMiddleware, requireAuth, requireRole } from '../../middleware/auth';
import { AdminDashboardController } from './dashboard.controller';

const router = new Router({ prefix: '/api/admin/dashboard' });
const controller = new AdminDashboardController();

router.use(authMiddleware, requireAuth, requireRole('admin'));

router.get('/', controller.index);

export const adminDashboardRouter = router;
