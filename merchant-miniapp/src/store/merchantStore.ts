import { create } from 'zustand';
import Taro from '@tarojs/taro';
import { authService } from '../services/auth.service';

/** 安全地从微信存储解析 JSON */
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

interface MerchantState {
  token: string | null;
  user: { name: string; role: string; tenantId: string; tenantName: string } | null;
  login: (tenantId: string, password: string) => Promise<void>;
  logout: () => void;
  init: () => void;
}

export const useMerchantStore = create<MerchantState>((set) => ({
  token: Taro.getStorageSync('merchant_token') || null,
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
    Taro.setStorageSync('merchant_token', token);
    Taro.setStorageSync('merchant_user', JSON.stringify(user));
    set({ token, user });
  },

  logout: () => {
    Taro.removeStorageSync('merchant_token');
    Taro.removeStorageSync('merchant_user');
    set({ token: null, user: null });
  },

  init: () => {
    const token = Taro.getStorageSync('merchant_token') || null;
    const user = safeJsonParse<MerchantState['user']>('merchant_user');
    set({ token, user });
  },
}));
