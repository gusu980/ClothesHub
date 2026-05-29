import Router from 'koa-router';
import { UserBannerController } from './banner.controller';

const router = new Router({ prefix: '/api/user/banners' });
const controller = new UserBannerController();

router.get('/', controller.list);

export const userBannerRouter = router;
