import Taro from '@tarojs/taro';
import { USER_API_BASE } from '../config/env';

/**
 * 图片选择与上传
 *
 * 流程：Taro.chooseMedia 选图 → Taro.uploadFile 上传到后端 → 拿到相对路径 URL。
 * 注意：
 * 1. uploadFile 不走 api.ts 封装（那封装只处理 JSON），需自行带 Authorization 头。
 * 2. 返回的 url 是相对路径（如 /uploads/xxx.jpg），展示时需用 resolveImageUrl 拼主机。
 */

/** 选择一张图片（压缩后返回临时路径） */
export async function chooseImage(): Promise<string> {
  const res: any = await Taro.chooseMedia({
    count: 1,
    mediaType: ['image'],
    sourceType: ['album', 'camera'],
    sizeType: ['compressed'],
  });
  const file = res?.tempFiles?.[0];
  if (!file?.tempFilePath) {
    throw new Error('未选择图片');
  }
  return file.tempFilePath as string;
}

/** 上传本地图片，返回服务端相对路径 */
export async function uploadImage(filePath: string): Promise<string> {
  const token = Taro.getStorageSync('user_token') as string;
  const res: any = await (Taro as any).uploadFile({
    url: `${USER_API_BASE}/upload`,
    filePath,
    name: 'file',
    header: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  // uploadFile 返回字符串，需自行解析
  let body: any;
  try {
    body = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
  } catch {
    throw new Error('上传响应解析失败');
  }
  if (body?.code !== 0) {
    throw new Error(body?.message || '上传失败');
  }
  return body?.data?.url as string;
}

/** 选择并上传一步到位 */
export async function pickAndUpload(): Promise<string> {
  const local = await chooseImage();
  return uploadImage(local);
}
