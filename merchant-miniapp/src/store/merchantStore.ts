import { create } from 'zustand';
import { authService } from '../services/auth.service';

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

interface MerchantState {
  token: string | null;
  user: { name: string; role: string; tenantId: string; tenantName: string } | null;
  login: (tenantId: string, password: string) => Promise<void>;
  logout: () => void;
  init: () => void;
}

export const useMerchantStore = create<MerchantState>((set) => ({
  token: localStorage.getItem('merchant_token') || null,
  user: safeJsonParse<MerchantState['user']>('merchant_user'),

  login: async (tenantId: string, password: string) => {
    const res = await authService.login({ tenantId, password });
    const { token, tenant } = res.data;
    const user = {
      name: tenant.name,
      role: 'owner' as const,
      tenantId: tenant.id,
      tenantName: tenant.name,
    };
    localStorage.setItem('merchant_token', token);
    localStorage.setItem('merchant_user', JSON.stringify(user));
    set({ token, user });
  },

  logout: () => {
    localStorage.removeItem('merchant_token');
    localStorage.removeItem('merchant_user');
    set({ token: null, user: null });
  },

  init: () => {
    const token = localStorage.getItem('merchant_token') || null;
    const user = safeJsonParse<MerchantState['user']>('merchant_user');
    set({ token, user });
  },
}));
