import Router from 'koa-router';
import { authMiddleware, requireAuth, requireRole } from '../../middleware/auth';
import { UserFavoriteController } from './favorite.controller';

const router = new Router({ prefix: '/api/user/favorites' });
const controller = new UserFavoriteController();

router.use(authMiddleware, requireAuth, requireRole('user'));

router.get('/', controller.list);
router.get('/check', controller.check);
router.post('/:productId', controller.toggle);
router.delete('/:productId', controller.remove);

export const userFavoriteRouter = router;
