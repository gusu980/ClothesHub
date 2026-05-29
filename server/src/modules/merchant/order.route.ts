import Router from 'koa-router';
import { authMiddleware, requireAuth } from '../../middleware/auth';
import { tenantMiddleware } from '../../middleware/tenant';
import { MerchantOrderController } from './order.controller';

const router = new Router({ prefix: '/api/merchant/orders' });
const controller = new MerchantOrderController();

router.use(authMiddleware, requireAuth, tenantMiddleware);

router.get('/', controller.list);
router.get('/:id', controller.detail);
router.post('/:id/ship', controller.ship);
router.post('/:id/refund/approve', controller.approveRefund);
router.post('/:id/refund/reject', controller.rejectRefund);

export const merchantOrderRouter = router;
