import Router from 'koa-router';
import { authMiddleware, requireAuth } from '../../middleware/auth';
import { tenantMiddleware } from '../../middleware/tenant';
import { MerchantProductController } from './product.controller';

const router = new Router({ prefix: '/api/merchant/products' });
const controller = new MerchantProductController();

router.use(authMiddleware, requireAuth, tenantMiddleware);

router.get('/', controller.list);
router.post('/', controller.create);
router.get('/:id', controller.detail);
router.put('/:id', controller.update);
router.put('/:id/status', controller.updateStatus);
router.delete('/:id', controller.remove);

export const merchantProductRouter = router;
