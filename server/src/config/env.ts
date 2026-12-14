import dotenv from 'dotenv';
import path from 'path';

// 加载 .env 文件（云端没有该文件，靠平台注入的环境变量；dotenv 找不到文件时静默跳过）
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

/** 环境变量校验与导出 */
interface EnvConfig {
  DATABASE_URL: string;
  JWT_SECRET: string;
  PORT: number;
  UPLOAD_DIR: string;
  /** 存储驱动：local（本地磁盘） | cloudbase（云存储） */
  STORAGE_DRIVER: string;
  /** CloudBase 环境 ID（STORAGE_DRIVER=cloudbase 时必填） */
  CLOUDBASE_ENV_ID: string;
  /** 云存储内的上传目录前缀 */
  CLOUDBASE_UPLOAD_PREFIX: string;
}

function loadEnv(): EnvConfig {
  const DATABASE_URL = process.env.DATABASE_URL;
  const JWT_SECRET = process.env.JWT_SECRET;
  const PORT = parseInt(process.env.PORT || '3000', 10);
  const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';
  const STORAGE_DRIVER = process.env.STORAGE_DRIVER || 'local';
  const CLOUDBASE_ENV_ID = process.env.CLOUDBASE_ENV_ID || '';
  const CLOUDBASE_UPLOAD_PREFIX = process.env.CLOUDBASE_UPLOAD_PREFIX || 'uploads';

  if (!DATABASE_URL) {
    throw new Error('Missing environment variable: DATABASE_URL');
  }
  if (!JWT_SECRET) {
    throw new Error('Missing environment variable: JWT_SECRET');
  }

  return {
    DATABASE_URL,
    JWT_SECRET,
    PORT,
    UPLOAD_DIR,
    STORAGE_DRIVER,
    CLOUDBASE_ENV_ID,
    CLOUDBASE_UPLOAD_PREFIX,
  };
}

export const env = loadEnv();
