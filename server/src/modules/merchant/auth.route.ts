import Router from 'koa-router';
import { authMiddleware, requireAuth } from '../../middleware/auth';
import { tenantMiddleware } from '../../middleware/tenant';
import { MerchantAuthController } from './auth.controller';

const router = new Router({ prefix: '/api/merchant/auth' });
const controller = new MerchantAuthController();

router.post('/login', controller.login);
router.use(authMiddleware, requireAuth, tenantMiddleware);
router.get('/profile', controller.profile);

export const merchantAuthRouter = router;
