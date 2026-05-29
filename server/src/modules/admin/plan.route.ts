import Router from 'koa-router';
import { authMiddleware, requireAuth, requireRole } from '../../middleware/auth';
import { AdminPlanController } from './plan.controller';

const router = new Router({ prefix: '/api/admin/plans' });
const controller = new AdminPlanController();

router.use(authMiddleware, requireAuth, requireRole('admin'));

router.get('/', controller.list);

export const adminPlanRouter = router;
