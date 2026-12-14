import { API_HOST } from '../config/env';

/**
 * 图片 URL 解析
 *
 * 后端返回的图片字段是相对路径（如 /uploads/product-dress-1.jpg），
 * 小程序里 <Image src="/uploads/..."> 会被当包内资源请求，必然 404，
 * 必须拼成绝对地址才能加载（生产需把域名加入 downloadFile 合法域名）。
 */
export function resolveImageUrl(url?: string | null): string {
  if (!url) return '';
  const u = url.trim();
  if (!u) return '';
  if (/^https?:\/\//i.test(u)) return u;
  if (u.startsWith('/assets/')) return u;
  if (u.startsWith('/')) return `${API_HOST}${u}`;
  return u;
}

/** 解析图片数组并过滤空值 */
export function resolveImageList(urls?: string[] | null): string[] {
  if (!Array.isArray(urls)) return [];
  return urls.map((u) => resolveImageUrl(u)).filter(Boolean);
}
