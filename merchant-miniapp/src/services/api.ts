import Taro from '@tarojs/taro';
import type { IApiResponse } from '../types/shared';
import { MERCHANT_API_BASE, IS_DEV } from '../config/env';

/**
 * API 配置
 *
 * 商家端小程序 API 封装
 * 基地址由 src/config/env.ts 统一管理（构建期注入，勿在业务代码硬编码）
 *
 * TODO: 与 user-miniapp 的依赖版本存在不一致（如 zustand 4.5.x vs 5.x），
 * 统一版本涉及 API 变更风险，暂以 merchant 现状为准，后续单独评估升级。
 */

// 开发：http://localhost:3000/api/merchant
// 生产：https://<你的域名>/api/merchant（须 HTTPS + 已加入合法域名）
const BASE_URL = MERCHANT_API_BASE;

/** 将 params 对象序列化为 URL query string */
function appendParams(url: string, params?: Record<string, any>): string {
  if (!params) return url;
  const qs = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');
  return qs ? `${url}${url.includes('?') ? '&' : '?'}${qs}` : url;
}

/**
 * 401 防重复跳转标志：并发请求同时收到 401 时只跳一次登录页
 * （redirectTo 重复调用会在控制台报错并可能丢失页面栈）
 */
let isRedirectingToLogin = false;

/** tabBar 页面不能用 redirectTo（微信会失败），必须 reLaunch */
const TAB_BAR_PAGES = [
  'pages/dashboard/index',
  'pages/product/list',
  'pages/order/list',
  'pages/settings/index',
];

function redirectToLogin(): void {
  if (isRedirectingToLogin) return;
  isRedirectingToLogin = true;
  Taro.removeStorageSync('merchant_token');
  Taro.removeStorageSync('merchant_user');
  const reset = () => {
    isRedirectingToLogin = false;
  };
  try {
    const pages = Taro.getCurrentPages();
    const route = pages.length ? pages[pages.length - 1]?.route : '';
    if (route && TAB_BAR_PAGES.includes(route)) {
      // 当前在 tabBar 页：redirectTo 会失败，改用 reLaunch
      Taro.reLaunch({ url: '/pages/login/index', complete: reset });
      return;
    }
  } catch {
    // getCurrentPages 异常时走下面的 redirect 兜底
  }
  Taro.redirectTo({ url: '/pages/login/index', complete: reset });
}

function request<R>(method: string, path: string, data?: any, config?: any): Promise<R> {
  const url = appendParams(`${BASE_URL}${path}`, config?.params);
  return new Promise((resolve, reject) => {
    const token = Taro.getStorageSync('merchant_token') as string;

    Taro.request({
      url,
      method: method as any,
      data: method === 'GET' ? undefined : data,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...config?.headers,
      },
      success: (res) => {
        // HTTP 层 401（令牌过期/无效）——业务 code 可能是 0，必须先判状态码
        if (res.statusCode === 401) {
          redirectToLogin();
          reject(new Error('登录已过期，请重新登录'));
          return;
        }
        const body = res.data as IApiResponse<any>;
        if (body.code !== 0) {
          reject(new Error(body.message || '请求失败'));
        } else {
          resolve(body as any);
        }
      },
      fail: (err) => {
        // 域名白名单错误 → 仅开发环境提示开启不校验
        const errMsg = err.errMsg || '';
        if (errMsg.includes('domain') || errMsg.includes('url not in')) {
          if (IS_DEV) {
            Taro.showToast({
              title: '请在详情中勾选「不校验合法域名」',
              icon: 'none',
              duration: 3000,
            });
          }
          reject(new Error(IS_DEV ? '请勾选「不校验合法域名」后重试' : '网络请求失败'));
          return;
        }
        reject(new Error(errMsg || '网络错误'));
      },
    });
  });
}

// 单泛型：R 为服务端返回的信封类型（IApiResponse / IPaginatedResponse）。
// 现有页面均按 res.data 从信封中取业务数据（如 orderService.getDetail → res.data），
// 故这里 resolve 完整信封 body，与各 service 的现有取值模式保持一致。
const api = {
  get:     <R>(url: string, config?: any) => request<R>('GET',    url, undefined, config),
  post:    <R>(url: string, data?: any, config?: any) => request<R>('POST',   url, data, config),
  put:     <R>(url: string, data?: any, config?: any) => request<R>('PUT',    url, data, config),
  delete:  <R>(url: string, config?: any) => request<R>('DELETE',  url, undefined, config),
};

export default api;
