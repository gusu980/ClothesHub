import Taro from '@tarojs/taro';

/**
 * 分享（转发给好友 / 分享到朋友圈）
 *
 * 微信要点：
 * 1. 转发给好友用 `path`（完整路径，以 / 开头）；分享到朋友圈用 `query`，
 *    朋友圈**始终打开当前页**并附带 query，不能指定其他页面。
 * 2. 分享出去的路径必须是 app.config.ts 中已注册的页面，否则对方打开白屏。
 *    本模块在开发环境会校验并告警。
 * 3. 封面图比例：转发 5:4，朋友圈 1:1，优先用商品主图。
 * 4. tabBar 页面也可以作为分享落地页（对方点击后由微信正常路由）。
 */

export interface IShareConfig {
  /** 转发/朋友圈标题 */
  title: string;
  /** 转发给好友的落地路径，以 / 开头 */
  path: string;
  /** 封面图（本地路径或网络图） */
  imageUrl?: string;
  /** 朋友圈 query 串（不带 ?），作用于当前页 */
  query?: string;
}

/** 已注册页面清单（与 app.config.ts 保持一致，用于分享路径校验） */
const REGISTERED_PAGES = [
  'pages/login/index',
  'pages/home/index',
  'pages/product/list',
  'pages/product/detail',
  'pages/cart/index',
  'pages/order/list',
  'pages/order/detail',
  'pages/order/confirm',
  'pages/order/payment',
  'pages/order/refund',
  'pages/tryon/entry',
  'pages/profile/index',
  'pages/profile/favorites',
  'pages/profile/address',
  'pages/profile/coupon',
  'pages/profile/history',
  'pages/category/index',
  'pages/activity/index',
  'pages/review/index',
  'pages/search/index',
  'pages/agreement/index',
];

/** 取路径的页面部分（去掉 query） */
function pageOf(path: string): string {
  return path.split('?')[0].replace(/^\//, '');
}

/** 校验分享路径是否指向已注册页面 */
export function isValidSharePath(path: string): boolean {
  if (!path || !path.startsWith('/')) return false;
  return REGISTERED_PAGES.includes(pageOf(path));
}

/**
 * 注册页面分享能力
 * @param getConfig 返回当前分享配置（放函数里以便读取最新的 state）
 */
export function useShare(getConfig: () => IShareConfig): void {
  Taro.useShareAppMessage(() => {
    const cfg = getConfig();
    // 小程序运行时没有 process（TS 环境也无其声明，TS2591），改用 Taro 官方环境判断：
    // 开发版直接告警，正式版跳过校验
    if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP && !isValidSharePath(cfg.path)) {
      console.warn(
        `[share] 分享路径未注册或格式错误：${cfg.path}\n` +
        `合法示例：/pages/product/detail?id=1`,
      );
    }
    return {
      title: cfg.title,
      path: cfg.path,
      imageUrl: cfg.imageUrl,
    };
  });

  Taro.useShareTimeline(() => {
    const cfg = getConfig();
    return {
      title: cfg.title,
      query: cfg.query,
      imageUrl: cfg.imageUrl,
    };
  });
}

/**
 * 从完整路径中抽出 query 串（供朋友圈使用）
 * 例：/pages/product/detail?id=12 → 'id=12'
 */
export function queryOf(path: string): string {
  const idx = path.indexOf('?');
  return idx >= 0 ? path.slice(idx + 1) : '';
}
