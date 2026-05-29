import Router from 'koa-router';
import { authMiddleware, requireAuth, requireRole } from '../../middleware/auth';
import { UserCartController } from './cart.controller';

const router = new Router({ prefix: '/api/user/cart' });
const controller = new UserCartController();

router.use(authMiddleware, requireAuth, requireRole('user'));

router.get('/', controller.list);
router.post('/', controller.add);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

export const userCartRouter = router;
