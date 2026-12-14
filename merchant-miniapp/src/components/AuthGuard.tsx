import { useEffect } from 'react';
import Taro, { useRouter } from '@tarojs/taro';
import { useMerchantStore } from '../store/merchantStore';
import { View, Text } from '@tarojs/components';

/**
 * 认证守卫 - 检查登录状态，未登录则跳转登录页
 * 使用 useEffect 避免 render 中跳转的反模式
 */
export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { token } = useMerchantStore();
  const router = useRouter();

  useEffect(() => {
    if (!token) {
      // 避免在登录页重复跳转
      if (router?.path !== '/pages/login/index') {
        Taro.redirectTo({ url: '/pages/login/index' });
      }
    }
  }, [token, router?.path]);

  if (!token) {
    return (
      <View className="loading-container">
        <Text>正在跳转...</Text>
      </View>
    );
  }

  return <>{children}</>;
}
