import { API_HOST } from '../config/env';

/**
 * 图片 URL 解析
 *
 * 后端返回的图片字段是**相对路径**（如 /uploads/product-dress-1.jpg），
 * 小程序里 <Image src="/uploads/..."> 会被当成本地包内资源去请求，必然 404。
 * 必须拼接成绝对地址才能正常加载：
 *   开发：http://localhost:3000/uploads/xxx.jpg（需勾选「不校验合法域名」）
 *   生产：https://<你的域名>/uploads/xxx.jpg（需加入 downloadFile 合法域名）
 *
 * 已是绝对地址（http/https开头）或包内路径（/assets/...）时原样返回。
 */
export function resolveImageUrl(url?: string | null): string {
  if (!url) return '';
  const u = url.trim();
  if (!u) return '';
  // 已是绝对地址
  if (/^https?:\/\//i.test(u)) return u;
  // 包内静态资源（Taro 打包的 assets）
  if (u.startsWith('/assets/')) return u;
  // 其它相对路径 → 拼主机
  if (u.startsWith('/')) return `${API_HOST}${u}`;
  return u;
}

/**
 * 解析一组图片 URL，并过滤掉空值
 */
export function resolveImageList(urls?: string[] | null): string[] {
  if (!Array.isArray(urls)) return [];
  return urls.map((u) => resolveImageUrl(u)).filter(Boolean);
}
