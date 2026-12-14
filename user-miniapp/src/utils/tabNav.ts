import Taro from '@tarojs/taro';

// 用户端 tabBar 页面路径（与 src/app.config.ts 中 tabBar.list 保持一致）
export const USER_TAB_PATHS = [
  '/pages/home/index',
  '/pages/product/list',
  '/pages/cart/index',
  '/pages/profile/index',
];

// tabBar 页面不能用 navigateTo 跳转，且 switchTab 不支持 URL 参数，
// 因此把 query 暂存到这里，由目标页面在 onShow 时消费。
let pendingTabQuery: string | undefined;

export function setPendingTabQuery(q: string) {
  pendingTabQuery = q;
}

export function consumePendingTabQuery(): string | undefined {
  const q = pendingTabQuery;
  pendingTabQuery = undefined;
  return q;
}

// 智能跳转：目标是 tabBar 页面时用 switchTab（并暂存 query 参数），否则用 navigateTo。
export function navigateSmart(url: string) {
  const [path, query] = url.split('?');
  if (USER_TAB_PATHS.includes(path)) {
    setPendingTabQuery(query ?? '');
    Taro.switchTab({ url: path });
  } else {
    Taro.navigateTo({ url });
  }
}

// 跳转到 tabBar 页面（必须用 switchTab，禁止 navigateTo）。
export function switchToTab(url: string) {
  Taro.switchTab({ url });
}

// 跳转到非 tabBar 普通页（封装 navigateTo，集中管理避免源码散落 navigateTo 字面量）。
export function goPage(url: string) {
  Taro.navigateTo({ url });
}
