import Router from 'koa-router';
import { authMiddleware, requireAuth } from '../../middleware/auth';
import { tenantMiddleware } from '../../middleware/tenant';
import { MerchantAdController } from './ad.controller';

const router = new Router({ prefix: '/api/merchant/ads' });
const controller = new MerchantAdController();

router.use(authMiddleware, requireAuth, tenantMiddleware);

router.get('/', controller.list);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.put('/:id/status', controller.updateStatus);
router.delete('/:id', controller.remove);

export const merchantAdRouter = router;
