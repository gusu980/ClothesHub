import Router from 'koa-router';
import { authMiddleware, requireAuth, requireRole } from '../../middleware/auth';
import { UserAuthController } from './auth.controller';

const router = new Router({ prefix: '/api/user/auth' });
const controller = new UserAuthController();

router.post('/register', controller.register);
router.post('/login', controller.login);
router.post('/send-code', controller.sendCode);
router.use(authMiddleware, requireAuth, requireRole('user'));
router.get('/profile', controller.profile);

export const userAuthRouter = router;
