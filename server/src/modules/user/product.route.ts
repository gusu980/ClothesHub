import Router from 'koa-router';
import { authMiddleware, requireAuth, requireRole } from '../../middleware/auth';
import { UserProductController } from './product.controller';

const router = new Router({ prefix: '/api/user/products' });
const controller = new UserProductController();

router.get('/', controller.list);
router.get('/search', controller.search);
router.get('/:id', controller.detail);
router.get('/:id/reviews', controller.reviews);

export const userProductRouter = router;
