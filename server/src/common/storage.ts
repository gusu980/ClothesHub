import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { env } from '../config/env';

/**
 * 文件存储抽象层
 *
 * 本地开发与云端部署的差异就在「文件放哪」：
 *  - 本地：写到磁盘 uploads/ 目录，返回相对路径 `/uploads/xxx.jpg`
 *  - 云端：容器本地盘**不持久**（重启/扩缩容即丢），必须写云存储，返回绝对 https URL
 *
 * 因此抽象出统一接口，由 env.STORAGE_DRIVER 切换，业务代码无感知。
 *
 * 前端无需改动：user/merchant 两端的 resolveImageUrl() 已同时支持
 * 相对路径（拼 API 主机）与绝对 URL（原样返回）。
 */

export interface IStoredFile {
  /** 可直接访问的 URL（本地为相对路径，云端为绝对 https 地址） */
  url: string;
  /** 存储内的标识路径（云端为 cloudPath，本地为文件名） */
  path: string;
  /** 文件字节数 */
  size: number;
}

export interface ISaveInput {
  buffer: Buffer;
  /** 原始文件名（用于取扩展名） */
  originalName: string;
  mimetype: string;
}

export interface IStorage {
  readonly driver: string;
  save(input: ISaveInput): Promise<IStoredFile>;
  /** 按 url 删除（本地与云端都尽力而为，失败不抛） */
  remove(url: string): Promise<void>;
}

/** 生成不冲突的文件名：时间戳-随机串.扩展名 */
function buildFilename(originalName: string): string {
  const ext = path.extname(originalName || '').toLowerCase() || '.jpg';
  const stamp = Date.now();
  const rand = crypto.randomBytes(4).toString('hex');
  return `${stamp}-${rand}${ext}`;
}

/* ============================================================
 * 本地磁盘存储（开发环境）
 * ============================================================ */
class LocalStorage implements IStorage {
  readonly driver = 'local';
  private root: string;

  constructor(root: string) {
    this.root = root;
    if (!fs.existsSync(this.root)) {
      fs.mkdirSync(this.root, { recursive: true });
    }
  }

  async save(input: ISaveInput): Promise<IStoredFile> {
    const filename = buildFilename(input.originalName);
    const dest = path.join(this.root, filename);
    await fs.promises.writeFile(dest, input.buffer);
    return {
      url: `/${env.UPLOAD_DIR}/${filename}`,
      path: filename,
      size: input.buffer.length,
    };
  }

  async remove(url: string): Promise<void> {
    try {
      const filename = path.basename(url);
      const dest = path.join(this.root, filename);
      if (fs.existsSync(dest)) await fs.promises.unlink(dest);
    } catch {
      // 删除失败不阻断主流程
    }
  }
}

/* ============================================================
 * 腾讯云 CloudBase 云存储（云端部署）
 * ============================================================ */
class CloudBaseStorage implements IStorage {
  readonly driver = 'cloudbase';
  private app: any;
  private envId: string;
  private cloudPrefix: string;

  constructor(envId: string, cloudPrefix: string) {
    this.envId = envId;
    this.cloudPrefix = cloudPrefix.replace(/^\/+/, '').replace(/\/+$/, '');
    // 延迟加载 SDK：本地开发没装也不报错。
    // 注意：@cloudbase/node-sdk 因传递依赖含多个高危漏洞（request/axios/jsonwebtoken 等）
    // 已从 package.json 移除。云端部署时如需云存储，请单独安装：
    //   npm i @cloudbase/node-sdk
    // 并评估其传递依赖的安全风险（或改用 COS SDK 等替代方案）。
    let cloudbase: any;
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      cloudbase = require('@cloudbase/node-sdk');
    } catch {
      throw new Error(
        'STORAGE_DRIVER=cloudbase 需要 @cloudbase/node-sdk，但未安装。' +
          '请执行：npm i @cloudbase/node-sdk（注意评估其传递依赖的安全风险）',
      );
    }
    this.app = cloudbase.init({ env: envId });
  }

  async save(input: ISaveInput): Promise<IStoredFile> {
    const filename = buildFilename(input.originalName);
    const cloudPath = this.cloudPrefix
      ? `${this.cloudPrefix}/${filename}`
      : filename;

    await this.app.uploadFile({
      cloudPath,
      fileContent: input.buffer,
    });

    return {
      url: await this.publicUrl(cloudPath),
      path: cloudPath,
      size: input.buffer.length,
    };
  }

  /**
   * 取可访问 URL
   * 优先用存储桶的 CDN 域名（公有读时可直接访问）；
   * 私有读则退化为临时签名链接（有效期由 maxAge 决定，过期需重新签发）。
   */
  private async publicUrl(cloudPath: string): Promise<string> {
    const fileID = `cloud://${this.envId}.${cloudPath}`;
    try {
      const res = await this.app.getTempFileURL({
        fileList: [{ fileID, maxAge: 60 * 60 * 24 * 7 }],
      });
      const url = res?.fileList?.[0]?.tempFileURL;
      if (url) return url;
    } catch {
      // 忽略，走下面的 CDN 兜底
    }
    // 兜底：直接拼云存储默认域名
    return `https://${this.envId}-${cloudPath}`;
  }

  async remove(url: string): Promise<void> {
    try {
      const fileID = url.startsWith('cloud://')
        ? url
        : `cloud://${this.envId}.${this.cloudPrefix}/${path.basename(url)}`;
      await this.app.deleteFile({ fileList: [fileID] });
    } catch {
      // 删除失败不阻断主流程
    }
  }
}

/* ============================================================
 * 工厂
 * ============================================================ */
let instance: IStorage | null = null;

/** 获取存储实例（单例） */
export function getStorage(): IStorage {
  if (instance) return instance;

  if (env.STORAGE_DRIVER === 'cloudbase') {
    if (!env.CLOUDBASE_ENV_ID) {
      throw new Error('STORAGE_DRIVER=cloudbase 时必须配置 CLOUDBASE_ENV_ID');
    }
    instance = new CloudBaseStorage(env.CLOUDBASE_ENV_ID, env.CLOUDBASE_UPLOAD_PREFIX);
  } else {
    instance = new LocalStorage(path.resolve(process.cwd(), env.UPLOAD_DIR));
  }
  return instance;
}

/** 仅测试用：重置单例 */
export function resetStorage(): void {
  instance = null;
}
