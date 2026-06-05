import { View, Text } from '@tarojs/components';
import { useState, useEffect, useCallback } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { cartService } from '../services/cart.service';

const tabs = [
  { path: '/home', label: '首页', icon: '🏠' },
  { path: '/category', label: '分类', icon: '🔍' },
  { path: '/cart', label: '购物车', icon: '🛒' },
  { path: '/profile', label: '我的', icon: '👤' },
];

export default function Layout() {
  const [cartCount, setCartCount] = useState(0);

  const fetchCartCount = useCallback(async () => {
    try {
      const res = await cartService.getList();
      setCartCount((res.data || []).length);
    } catch {
      setCartCount(0);
    }
  }, []);

  useEffect(() => {
    fetchCartCount();
    // Poll for cart count updates every 5 seconds
    const interval = setInterval(fetchCartCount, 5000);
    return () => clearInterval(interval);
  }, [fetchCartCount]);

  return (
    <View className="app-container">
      <View className="app-content">
        <Outlet />
      </View>
      <View className="bottom-tab">
        {tabs.map((t) => (
          <NavLink
            key={t.path}
            to={t.path}
            className={({ isActive }: { isActive: boolean }) => `tab-item ${isActive ? 'active' : ''}`}
          >
            <View className="tab-icon">
              <Text>{t.icon}</Text>
              {t.path === '/cart' && cartCount > 0 && (
                <Text style={{
                  position: 'absolute',
                  top: -4,
                  right: -8,
                  background: '#ff4d4f',
                  color: '#fff',
                  fontSize: 10,
                  borderRadius: 8,
                  padding: '0 4px',
                  minWidth: 16,
                  textAlign: 'center',
                  lineHeight: '16px',
                }}>{cartCount}</Text>
              )}
            </View>
            <View><Text>{t.label}</Text></View>
          </NavLink>
        ))}
      </View>
    </View>
  );
}
