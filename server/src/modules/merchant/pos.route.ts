import Router from 'koa-router';
import { authMiddleware, requireAuth } from '../../middleware/auth';
import { tenantMiddleware } from '../../middleware/tenant';
import { MerchantPOSController } from './pos.controller';

const router = new Router({ prefix: '/api/merchant/pos' });
const controller = new MerchantPOSController();

router.use(authMiddleware, requireAuth, tenantMiddleware);

router.post('/scan', controller.scan);
router.post('/checkout', controller.checkout);
router.get('/orders', controller.orders);
router.post('/orders/:id/refund', controller.refund);

export const merchantPOSRouter = router;
