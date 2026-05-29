import multer from 'multer';
import path from 'path';
import { env } from '../config/env';
import { BusinessError } from '../common/errors';

/** 文件存储配置 */
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.resolve(process.cwd(), env.UPLOAD_DIR));
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;
    cb(null, uniqueName);
  },
});

/** 文件过滤：仅允许图片 */
const fileFilter = (_req: Express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('仅支持 JPG/PNG/GIF/WEBP 格式图片'));
  }
};

/** multer 实例 */
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

/** 单文件上传中间件 */
export const uploadSingle = upload.single('file');

/** 多文件上传中间件（最多10个） */
export const uploadMultiple = upload.array('files', 10);

/** 获取文件 URL */
export function getFileUrl(filename: string): string {
  return `/${env.UPLOAD_DIR}/${filename}`;
}

/** 处理上传结果的 Koa 中间件（需配合路由使用） */
export function uploadMiddleware(type: 'single' | 'multiple' = 'single'): import('koa').Middleware {
  return async (ctx, next) => {
    const req = ctx.req as unknown as Express.Request;
    const multerHandler = type === 'single' ? uploadSingle : uploadMultiple;

    await new Promise<void>((resolve, reject) => {
      multerHandler(req as any, ctx.res as any, (err) => {
        if (err) {
          reject(new BusinessError(err.message || '文件上传失败', 400));
        } else {
          resolve();
        }
      });
    });

    // 将文件信息挂载到 ctx 上
    if (type === 'single') {
      const file = (req as any).file as Express.Multer.File | undefined;
      if (file) {
        ctx.state.file = file;
        ctx.state.fileUrl = getFileUrl(file.filename);
      }
    } else {
      const files = (req as any).files as Express.Multer.File[] | undefined;
      if (files) {
        ctx.state.files = files;
        ctx.state.fileUrls = files.map((f) => getFileUrl(f.filename));
      }
    }

    await next();
  };
}
