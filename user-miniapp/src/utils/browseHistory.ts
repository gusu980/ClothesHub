import Taro from '@tarojs/taro';

/**
 * 浏览足迹（本机存储）
 *
 * 隐私考量：浏览记录属于个人数据，仅保存在用户设备本地，
 * 不上传服务端、不跨设备同步，符合数据最小化原则。
 */

const STORAGE_KEY = 'user_browse_history';
const MAX_RECORDS = 50;

export interface IBrowseRecord {
  productId: number;
  name: string;
  image?: string;
  price?: number;
  /** 浏览时间（已格式化为「MM-DD HH:mm」便于展示） */
  viewedAt: string;
}

function formatTime(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** 读取浏览记录（按浏览时间倒序） */
export function getBrowseHistory(): IBrowseRecord[] {
  try {
    const raw = Taro.getStorageSync(STORAGE_KEY);
    if (!raw) return [];
    const list = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/**
 * 记录一次浏览
 * 同一商品只保留最新一条，并置顶
 */
export function recordBrowse(record: { productId: number; name: string; image?: string; price?: number }): void {
  if (!record?.productId) return;
  try {
    const prev = getBrowseHistory().filter((r) => r.productId !== record.productId);
    const next: IBrowseRecord[] = [
      { ...record, viewedAt: formatTime(new Date()) },
      ...prev,
    ].slice(0, MAX_RECORDS);
    Taro.setStorageSync(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 存储失败（如隐私模式）时静默忽略，不影响浏览
  }
}

/** 清空浏览记录 */
export function clearBrowseHistory(): void {
  try {
    Taro.removeStorageSync(STORAGE_KEY);
  } catch {
    // 忽略
  }
}