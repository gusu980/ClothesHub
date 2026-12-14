import { create } from 'zustand';
import Taro from '@tarojs/taro';

/** 安全地从 Taro 存储解析 JSON */
function safeJsonParse<T>(key: string): T | null {
  try {
    const raw = Taro.getStorageSync(key);
    if (!raw || raw === 'undefined' || raw === 'null') return null;
    return JSON.parse(raw) as T;
  } catch {
    Taro.removeStorageSync(key);
    return null;
  }
}

/** 登录接口返回的用户结构（服务端 wechat-login 返回，字段可能缺省） */
interface UserInfo {
  id: number;
  nickname?: string;
  phone?: string;
  avatar?: string | null;
  membership: string;
  tryonCredits: number;
}

interface UserState {
  token: string | null;
  user: UserInfo | null;
  isLoggedIn: boolean;
  login: (token: string, user: UserInfo) => void;
  logout: () => void;
  init: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  token: Taro.getStorageSync('user_token') || null,
  user: safeJsonParse<UserInfo>('user_info'),
  isLoggedIn: !!Taro.getStorageSync('user_token'),

  login: (token: string, user: UserInfo) => {
    Taro.setStorageSync('user_token', token);
    Taro.setStorageSync('user_info', JSON.stringify(user));
    set({ token, user, isLoggedIn: true });
  },

  logout: () => {
    Taro.removeStorageSync('user_token');
    Taro.removeStorageSync('user_info');
    set({ token: null, user: null, isLoggedIn: false });
  },

  init: () => {
    const token = Taro.getStorageSync('user_token') || null;
    const user = safeJsonParse<UserInfo>('user_info');
    set({ token, user, isLoggedIn: !!token });
  },
}));
