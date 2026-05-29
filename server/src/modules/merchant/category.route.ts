import Router from 'koa-router';
import { authMiddleware, requireAuth } from '../../middleware/auth';
import { tenantMiddleware } from '../../middleware/tenant';
import { MerchantCategoryController } from './category.controller';

const router = new Router({ prefix: '/api/merchant/categories' });
const controller = new MerchantCategoryController();

router.use(authMiddleware, requireAuth, tenantMiddleware);

router.get('/', controller.list);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

export const merchantCategoryRouter = router;
