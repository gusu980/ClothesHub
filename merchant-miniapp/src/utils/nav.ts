import Taro from '@tarojs/taro';

// 商家端 tabBar 首页（与 src/app.config.ts tabBar.list 保持一致）
export const MERCHANT_HOME = '/pages/dashboard/index';

/**
 * 安全返回：仅当当前页面不是导航栈的第一个页面时才 navigateBack；
 * 否则（扫码/分享直入、被当作入口页、或作为栈底打开）切换到首页 tabBar，
 * 避免 MiniProgramError: navigateBack:fail cannot navigate back at first page。
 *
 * @param homeUrl 兜底首页路由，默认商家端首页
 */
export function safeBack(homeUrl: string = MERCHANT_HOME) {
  try {
    const pages = Taro.getCurrentPages();
    if (pages && pages.length > 1) {
      try {
        Taro.navigateBack();
        return;
      } catch (e) {
        // 极端时序下 navigateBack 仍失败时，兜底回首页，绝不抛出 MiniProgramError
      }
    }
  } catch (e) {
    // getCurrentPages 不可用时忽略，走下方兜底逻辑
  }
  Taro.switchTab({ url: homeUrl });
}
