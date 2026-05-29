import Router from 'koa-router';
import { authMiddleware, requireAuth } from '../../middleware/auth';
import { tenantMiddleware } from '../../middleware/tenant';
import { MerchantActivityController } from './activity.controller';

const router = new Router({ prefix: '/api/merchant/activities' });
const controller = new MerchantActivityController();

router.use(authMiddleware, requireAuth, tenantMiddleware);

router.get('/', controller.list);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.post('/:id/push', controller.push);
router.delete('/:id', controller.remove);

export const merchantActivityRouter = router;
