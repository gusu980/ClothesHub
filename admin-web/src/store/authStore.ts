import { create } from 'zustand';
import { getToken, setToken, removeToken } from '../services/api';
import { adminService } from '../services/admin.service';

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

interface AuthState {
  token: string | null;
  user: { username: string; name?: string; role?: string } | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: getToken(),
  user: safeJsonParse<{ username: string }>('admin_user'),
  loading: false,

  login: async (username: string, password: string) => {
    set({ loading: true });
    try {
      const result = await adminService.login({ username, password });
      const { token, admin } = result.data;
      const user = { username: admin.username, name: admin.name, role: admin.role };
      setToken(token);
      localStorage.setItem('admin_user', JSON.stringify(user));
      set({ token, user, loading: false });
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  logout: () => {
    removeToken();
    localStorage.removeItem('admin_user');
    set({ token: null, user: null });
  },

  initialize: () => {
    set({ token: getToken(), user: safeJsonParse<{ username: string }>('admin_user') });
  },
}));
