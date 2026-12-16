import Taro from '@tarojs/taro';
import type { IApiResponse } from '../types/shared';
import { USER_API_BASE, IS_DEV } from '../config/env';

/**
 * API 配置
 *
 * 用户端小程序 API 封装
 * 使用 Taro.request 替代 axios，适配微信小程序环境
 * 基地址由 src/config/env.ts 统一管理（构建期注入，勿在业务代码硬编码）
 */

const BASE_URL = USER_API_BASE;

/**
 * 401 跳转防抖标志：并发请求同时 401 时只跳一次登录页，
 * 避免多次 redirectTo 相互覆盖/重复清缓存。
 */
let isRedirectingToLogin = false;

/** tabBar 页面不能用 redirectTo（微信会失败），必须 reLaunch */
const TAB_BAR_PAGES = [
  'pages/home/index',
  'pages/product/list',
  'pages/cart/index',
  'pages/profile/index',
];

function redirectToLogin(): void {
  if (isRedirectingToLogin) return;
  isRedirectingToLogin = true;
  Taro.removeStorageSync('user_token');
  Taro.removeStorageSync('user_info');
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

/** 将 params 对象序列化为 URL query string */
function appendParams(url: string, params?: Record<string, any>): string {
  if (!params) return url;
  const qs = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');
  return qs ? `${url}${url.includes('?') ? '&' : '?'}${qs}` : url;
}

function request<R>(method: string, path: string, data?: any, config?: any): Promise<R> {
  const url = appendParams(`${BASE_URL}${path}`, config?.params);
  return new Promise((resolve, reject) => {
    const token = Taro.getStorageSync('user_token') as string;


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
        const errMsg = err.errMsg || '';
        if (errMsg.includes('domain') || errMsg.includes('url not in')) {
          // 仅开发环境给「不校验合法域名」提示，生产环境不暴露实现细节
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

const api = {
  get:     <T = any, R = T>(url: string, config?: any) => request<R>('GET',    url, undefined, config),
  post:    <T = any, R = T>(url: string, data?: any, config?: any) => request<R>('POST',   url, data, config),
  put:     <T = any, R = T>(url: string, data?: any, config?: any) => request<R>('PUT',    url, data, config),
  delete:  <T = any, R = T>(url: string, config?: any) => request<R>('DELETE',  url, undefined, config),
};

export default api;
