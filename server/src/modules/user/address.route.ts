import Router from 'koa-router';
import { authMiddleware, requireAuth, requireRole } from '../../middleware/auth';
import { UserAddressController } from './address.controller';

const router = new Router({ prefix: '/api/user/addresses' });
const controller = new UserAddressController();

router.use(authMiddleware, requireAuth, requireRole('user'));

router.get('/', controller.list);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);
router.put('/:id/default', controller.setDefault);

export const userAddressRouter = router;
