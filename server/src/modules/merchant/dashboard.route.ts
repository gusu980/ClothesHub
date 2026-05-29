import Router from 'koa-router';
import { authMiddleware, requireAuth } from '../../middleware/auth';
import { tenantMiddleware } from '../../middleware/tenant';
import { MerchantDashboardController } from './dashboard.controller';

const router = new Router({ prefix: '/api/merchant/dashboard' });
const controller = new MerchantDashboardController();

router.use(authMiddleware, requireAuth, tenantMiddleware);

router.get('/', controller.index);

export const merchantDashboardRouter = router;
