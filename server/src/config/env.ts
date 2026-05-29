import dotenv from 'dotenv';
import path from 'path';

// 加载 .env 文件
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

/** 环境变量校验与导出 */
interface EnvConfig {
  DATABASE_URL: string;
  JWT_SECRET: string;
  PORT: number;
  UPLOAD_DIR: string;
}

function loadEnv(): EnvConfig {
  const DATABASE_URL = process.env.DATABASE_URL;
  const JWT_SECRET = process.env.JWT_SECRET;
  const PORT = parseInt(process.env.PORT || '3000', 10);
  const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';

  if (!DATABASE_URL) {
    throw new Error('Missing environment variable: DATABASE_URL');
  }
  if (!JWT_SECRET) {
    throw new Error('Missing environment variable: JWT_SECRET');
  }

  return { DATABASE_URL, JWT_SECRET, PORT, UPLOAD_DIR };
}

export const env = loadEnv();
