import Router from 'koa-router';
import { UserHomeController } from './home.controller';

const router = new Router({ prefix: '/api/user/home' });
const controller = new UserHomeController();

router.get('/', controller.index);

export const userHomeRouter = router;
