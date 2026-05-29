import Router from 'koa-router';
import { authMiddleware, requireAuth } from '../../middleware/auth';
import { tenantMiddleware } from '../../middleware/tenant';
import { MerchantStaffController } from './staff.controller';

const router = new Router({ prefix: '/api/merchant/staff' });
const controller = new MerchantStaffController();

router.use(authMiddleware, requireAuth, tenantMiddleware);

router.get('/', controller.list);
router.post('/', controller.create);
router.put('/:id', controller.update);

export const merchantStaffRouter = router;
