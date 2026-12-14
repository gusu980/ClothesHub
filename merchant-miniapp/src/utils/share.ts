import Taro from '@tarojs/taro';
import { IS_DEV } from '../config/env';

/**
 * 分享（转发给好友 / 分享到朋友圈）
 *
 * 微信要点：
 * 1. 转发用 `path`（完整路径）；朋友圈用 `query`，**始终打开当前页**并附带 query。
 * 2. 分享路径必须是 app.config.ts 中已注册的页面，否则对方打开白屏，开发环境会告警。
 * 3. 封面图比例：转发 5:4，朋友圈 1:1。
 */

export interface IShareConfig {
  title: string;
  path: string;
  imageUrl?: string;
  query?: string;
}

/** 已注册页面清单（与 app.config.ts 保持一致） */
const REGISTERED_PAGES = [
  'pages/login/index',
  'pages/dashboard/index',
  'pages/product/list',
  'pages/product/detail',
  'pages/product/edit',
  'pages/order/list',
  'pages/order/detail',
  'pages/inventory/list',
  'pages/supplier/list',
  'pages/plate/list',
  'pages/ad/list',
  'pages/activity/list',
  'pages/pos/scan',
  'pages/staff/list',
  'pages/settings/index',
];

function pageOf(path: string): string {
  return path.split('?')[0].replace(/^\//, '');
}

/** 校验分享路径是否指向已注册页面 */
export function isValidSharePath(path: string): boolean {
  if (!path || !path.startsWith('/')) return false;
  return REGISTERED_PAGES.includes(pageOf(path));
}

/** 注册页面分享能力 */
export function useShare(getConfig: () => IShareConfig): void {
  Taro.useShareAppMessage(() => {
    const cfg = getConfig();
    // Taro 小程序环境无 process，用构建期注入的 IS_DEV 代替 process.env.NODE_ENV 判断
    if (IS_DEV && !isValidSharePath(cfg.path)) {
      console.warn(`[share] 分享路径未注册或格式错误：${cfg.path}`);
    }
    return { title: cfg.title, path: cfg.path, imageUrl: cfg.imageUrl };
  });

  Taro.useShareTimeline(() => {
    const cfg = getConfig();
    return { title: cfg.title, query: cfg.query, imageUrl: cfg.imageUrl };
  });
}

/** 从完整路径中抽出 query 串 */
export function queryOf(path: string): string {
  const idx = path.indexOf('?');
  return idx >= 0 ? path.slice(idx + 1) : '';
}
