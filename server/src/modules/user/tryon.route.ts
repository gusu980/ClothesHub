import Router from 'koa-router';
import { authMiddleware, requireAuth, requireRole } from '../../middleware/auth';
import { UserTryonController } from './tryon.controller';

const router = new Router({ prefix: '/api/user/tryon' });
const controller = new UserTryonController();

router.use(authMiddleware, requireAuth, requireRole('user'));

router.get('/credits', controller.credits);
router.post('/watch-ad', controller.watchAd);

export const userTryonRouter = router;
