import Router from 'koa-router';
import { authMiddleware, requireAuth, requireRole } from '../../middleware/auth';
import { UserCouponController } from './coupon.controller';

const router = new Router({ prefix: '/api/user/coupons' });
const controller = new UserCouponController();

router.use(authMiddleware, requireAuth, requireRole('user'));

router.get('/', controller.list);
router.post('/:id/claim', controller.claim);

export const userCouponRouter = router;
