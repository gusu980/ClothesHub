import Router from 'koa-router';
import { authMiddleware, requireAuth, requireRole } from '../../middleware/auth';
import { UserOrderController } from './order.controller';

const router = new Router({ prefix: '/api/user/orders' });
const controller = new UserOrderController();

router.use(authMiddleware, requireAuth, requireRole('user'));

router.post('/', controller.create);
router.get('/', controller.list);
router.get('/:id', controller.detail);
router.post('/:id/pay', controller.pay);
router.post('/:id/confirm-pay', controller.confirmPay);
router.post('/:id/cancel', controller.cancel);
router.post('/:id/confirm', controller.confirm);
router.post('/:id/refund', controller.refund);

export const userOrderRouter = router;
