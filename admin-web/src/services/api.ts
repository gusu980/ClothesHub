import axios from 'axios';
import type { IApiResponse } from '../types/shared';

// Token management
// 注意：token 存放在 localStorage 中存在 XSS 风险（恶意脚本可读取）。
// 更安全的方案是 http-only Cookie，但需要后端配合改造，暂维持现状。
const TOKEN_KEY = 'admin_token';
const USER_KEY = 'admin_user';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getStoredUser(): { username: string } | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw || raw === 'undefined' || raw === 'null') return null;
    return JSON.parse(raw);
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
}

// Axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/admin',
  timeout: 10000,
});

// Request interceptor: attach JWT token
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: unified error handling
api.interceptors.response.use(
  (response) => {
    const data = response.data as IApiResponse<unknown>;
    if (data.code !== 0) {
      return Promise.reject(new Error(data.message || '请求失败'));
    }
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      removeToken();
      // 拦截器中无法使用 react-router，保留整页跳转
      window.location.href = '/login';
    }
    // 统一 reject Error 实例，保证各页面 err.message 正常工作
    return Promise.reject(
      new Error(error.response?.data?.message || error.message || '请求失败')
    );
  }
);

/**
 * 请求辅助函数：响应拦截器已返回 response.data（IApiResponse<T> 结构），
 * 这里显式声明返回类型，避免 axios 双泛型 <any, T> 导致的类型失效。
 */
export async function request<T>(config: {
  method: 'get' | 'post' | 'put' | 'delete';
  url: string;
  params?: unknown;
  data?: unknown;
}): Promise<IApiResponse<T>> {
  return api.request(config) as Promise<IApiResponse<T>>;
}

export default api;
