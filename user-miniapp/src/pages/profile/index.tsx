import { useEffect } from 'react';
import { View, Text, Button, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useUserStore } from '../../store/userStore';
import avatarIcon from '../../assets/icons/avatar.svg';
import chevronIcon from '../../assets/icons/chevron-right.svg';
import PageHeader from '../../components/PageHeader';

const menus = [
  { label: '我的订单', color: '#FF5470', path: '/pages/order/list' },
  { label: '优惠券', color: '#FFD23F', path: '/pages/profile/coupon' },
  { label: '我的收藏', color: '#FF4D6D', path: '/pages/profile/favorites' },
  { label: '浏览足迹', color: '#25D0A0', path: '/pages/profile/history' },
  { label: '收货地址', color: '#3DA5FF', path: '/pages/profile/address' },
  { label: '联系客服', color: '#A66BFF', path: '' },
  { label: '在线试衣', color: '#FF8A3D', path: '/pages/tryon/entry' },
];

const TAB_PATHS = ['/pages/home/index', '/pages/product/list', '/pages/cart/index', '/pages/profile/index'];

export default function ProfilePage() {
  const { user, logout, init } = useUserStore();

  // 挂载时从 storage 重新同步登录态（store 初始值只在模块加载时读一次，
  // 401 登出等外部清缓存场景下 store 可能与实际不一致）
  useEffect(() => {
    init();
  }, [init]);

  const handleNavigate = (path: string) => {
    if (!path) return;
    if (TAB_PATHS.includes(path)) {
      Taro.switchTab({ url: path });
    } else {
      Taro.navigateTo({ url: path });
    }
  };

  return (
    <View className="page profile-page">
      <PageHeader title="我的" showBack={false} />

      {/* User info card */}
      <View className="card profile-card">
        <View className="profile-avatar">
          <Image className="profile-avatar-img" src={avatarIcon} mode="aspectFit" />
        </View>
        <Text className="profile-name">{user?.nickname || '用户'}</Text>
        <Text className="profile-phone">{user?.phone || ''}</Text>
      </View>

      {/* Menu list */}
      <View className="card profile-menu">
        {menus.map((m, i) => (
          <View
            key={m.label}
            className="profile-menu-item"
            style={{ borderBottom: i < menus.length - 1 ? '1px solid var(--color-border-subtle)' : 'none' }}
            onClick={() => handleNavigate(m.path)}
          >
            <View className="flex-row" style={{ gap: 14, alignItems: 'center' }}>
              <View className="profile-menu-icon" style={{ background: m.color }} />
              <Text style={{ fontSize: 16, color: 'var(--color-text)' }}>{m.label}</Text>
            </View>
            <Image src={chevronIcon} className="chevron" mode="aspectFit" />
          </View>
        ))}
      </View>

      {/* Logout */}
      <View style={{ margin: 'var(--space-4) var(--space-4) 0' }}>
        <Button
          className="btn btn-danger btn-block"
          onClick={() => { logout(); Taro.reLaunch({ url: '/pages/login/index' }); }}
        >
          退出登录
        </Button>
      </View>

      <Text style={{ textAlign: 'center', fontSize: 12, color: 'var(--color-text-muted)', marginTop: 20, display: 'block' }}>
        ClothesHub v1.0
      </Text>

      <View style={{ height: 20 }} />
    </View>
  );
}
