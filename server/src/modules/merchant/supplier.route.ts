import Router from 'koa-router';
import { authMiddleware, requireAuth } from '../../middleware/auth';
import { tenantMiddleware } from '../../middleware/tenant';
import { MerchantSupplierController } from './supplier.controller';

const router = new Router({ prefix: '/api/merchant/suppliers' });
const controller = new MerchantSupplierController();

router.use(authMiddleware, requireAuth, tenantMiddleware);

router.get('/', controller.list);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

export const merchantSupplierRouter = router;
