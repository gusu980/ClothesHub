import Router from 'koa-router';
import { authMiddleware, requireAuth } from '../../middleware/auth';
import { tenantMiddleware } from '../../middleware/tenant';
import { MerchantPlateController } from './plate.controller';

const router = new Router({ prefix: '/api/merchant/plates' });
const controller = new MerchantPlateController();

router.use(authMiddleware, requireAuth, tenantMiddleware);

router.get('/', controller.list);
router.post('/generate', controller.generate);
router.get('/:plateCode/scan', controller.scan);
router.put('/:id/invalidate', controller.invalidate);

export const merchantPlateRouter = router;
