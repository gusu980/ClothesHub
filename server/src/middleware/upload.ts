import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { env } from '../config/env';
import { BusinessError } from '../common/errors';
import { getStorage } from '../common/storage';

/**
 * 文件上传中间件
 *
 * 用 multer 的 **memoryStorage** 接收文件，再交给存储抽象层落盘：
 *  - STORAGE_DRIVER=local    → 写磁盘 uploads/ 目录，返回 /uploads/xxx
 *  - STORAGE_DRIVER=cloudbase → 写 CloudBase 云存储，返回绝对 https URL
 * 云端容器的本地盘不持久，所以云上必须走云存储（见 common/storage.ts）。
 */

/** 上传根目录（本地模式使用；确保存在，multer 不会自动创建） */
const UPLOAD_ROOT = path.resolve(process.cwd(), env.UPLOAD_DIR);
if (!fs.existsSync(UPLOAD_ROOT)) {
  fs.mkdirSync(UPLOAD_ROOT, { recursive: true });
}

/** 内存存储：先收进内存，再由存储层决定落地方式 */
const storage = multer.memoryStorage();

/** 文件过滤：仅允许图片 */
const fileFilter = (
  _req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) => {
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

/**
 * 获取文件 URL（保留旧接口，内部走存储抽象层）
 * @param filename 存储内文件名
 */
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

    const fileStorage = getStorage();

    if (type === 'single') {
      const file = (req as any).file as Express.Multer.File | undefined;
      if (file) {
        const saved = await fileStorage.save({
          buffer: file.buffer,
          originalName: file.originalname,
          mimetype: file.mimetype,
        });
        ctx.state.file = file;
        ctx.state.fileUrl = saved.url;
        ctx.state.filePath = saved.path;
      }
    } else {
      const files = (req as any).files as Express.Multer.File[] | undefined;
      if (files && files.length > 0) {
        const savedList = await Promise.all(
          files.map((f) =>
            fileStorage.save({
              buffer: f.buffer,
              originalName: f.originalname,
              mimetype: f.mimetype,
            }),
          ),
        );
        ctx.state.files = files;
        ctx.state.fileUrls = savedList.map((s) => s.url);
      }
    }

    await next();
  };
}
