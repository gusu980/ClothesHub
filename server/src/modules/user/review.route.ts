import Router from 'koa-router';
import { authMiddleware, requireAuth, requireRole } from '../../middleware/auth';
import { UserReviewController } from './review.controller';

const router = new Router({ prefix: '/api/user/reviews' });
const controller = new UserReviewController();

router.post('/', authMiddleware, requireAuth, requireRole('user'), controller.create);

export const userReviewRouter = router;
