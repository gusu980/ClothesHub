import Router from 'koa-router';
import { authMiddleware, requireAuth } from '../../middleware/auth';
import { tenantMiddleware } from '../../middleware/tenant';
import { MerchantInventoryController } from './inventory.controller';

const router = new Router({ prefix: '/api/merchant/inventory' });
const controller = new MerchantInventoryController();

router.use(authMiddleware, requireAuth, tenantMiddleware);

router.get('/overview', controller.overview);
router.post('/stock-in', controller.stockIn);
router.post('/stock-out', controller.stockOut);
router.get('/logs', controller.logs);

export const merchantInventoryRouter = router;
