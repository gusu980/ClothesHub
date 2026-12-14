import Router from 'koa-router';
import { UserCategoryController } from './category.controller';

const router = new Router({ prefix: '/api/user/categories' });
const controller = new UserCategoryController();

router.get('/', controller.tree);
router.get('/flat', controller.flat);

export const userCategoryRouter = router;
