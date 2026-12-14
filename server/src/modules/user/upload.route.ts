import Router from 'koa-router';
import { authMiddleware, requireAuth, requireRole } from '../../middleware/auth';
import { uploadMiddleware } from '../../middleware/upload';
import { UserUploadController } from './upload.controller';

const router = new Router({ prefix: '/api/user/upload' });
const controller = new UserUploadController();

router.use(authMiddleware, requireAuth, requireRole('user'));

// multipart 必须在鉴权之后处理：koa-jwt 依赖 request 头，bodyParser 不解析 multipart
router.post('/', uploadMiddleware('single'), controller.single);

export const userUploadRouter = router;
