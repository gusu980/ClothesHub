import { useEffect } from 'react';
import Taro from '@tarojs/taro';
import { useUserStore } from '../store/userStore';

/**
 * 认证守卫 - 检查登录状态，未登录则跳转登录页
 */
export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { token } = useUserStore();

  useEffect(() => {
    if (!token) {
      Taro.redirectTo({ url: '/pages/login/index' });
    }
  }, [token]);

  if (!token) {
    return null;
  }

  return <>{children}</>;
}
