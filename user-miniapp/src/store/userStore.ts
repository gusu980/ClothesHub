import { create } from 'zustand';

/** 安全地从 localStorage 解析 JSON */
function safeJsonParse<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw || raw === 'undefined' || raw === 'null') return null;
    return JSON.parse(raw) as T;
  } catch {
    localStorage.removeItem(key);
    return null;
  }
}

interface UserInfo {
  id: number;
  nickname: string;
  avatar: string | null;
  phone: string;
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
  token: localStorage.getItem('user_token') || null,
  user: safeJsonParse<UserInfo>('user_info'),
  isLoggedIn: !!localStorage.getItem('user_token'),

  login: (token: string, user: UserInfo) => {
    localStorage.setItem('user_token', token);
    localStorage.setItem('user_info', JSON.stringify(user));
    set({ token, user, isLoggedIn: true });
  },

  logout: () => {
    localStorage.removeItem('user_token');
    localStorage.removeItem('user_info');
    set({ token: null, user: null, isLoggedIn: false });
  },

  init: () => {
    const token = localStorage.getItem('user_token') || null;
    const user = safeJsonParse<UserInfo>('user_info');
    set({ token, user, isLoggedIn: !!token });
  },
}));
