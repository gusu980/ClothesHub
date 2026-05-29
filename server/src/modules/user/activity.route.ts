import Router from 'koa-router';
import { UserActivityController } from './activity.controller';

const router = new Router({ prefix: '/api/user/activities' });
const controller = new UserActivityController();

router.get('/', controller.list);

export const userActivityRouter = router;
