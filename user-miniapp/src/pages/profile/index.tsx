import { View, Text, Button } from '@tarojs/components';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../../store/userStore';

const menus = [
  { label: '我的订单', icon: '📋', path: '/orders' },
  { label: '优惠券', icon: '🎫', path: '/profile/coupons' },
  { label: '我的收藏', icon: '❤️', path: '/profile/favorites' },
  { label: '浏览足迹', icon: '👣', path: '/profile/history' },
  { label: '收货地址', icon: '📍', path: '/profile/address' },
  { label: '联系客服', icon: '💬', path: '' },
  { label: '在线试衣', icon: '✨', path: '/tryon' },
];

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout } = useUserStore();

  return (
    <View>
      <View className="page-header"><Text style={{ fontSize: 18, color: '#333', fontWeight: 700 }}>我的</Text></View>
      <View className="card" style={{ textAlign: 'center', padding: 20 }}>
        <View style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg,#ff4d8f,#ff8a65)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 8px' }}>
          <Text>👤</Text>
        </View>
        <View style={{ fontSize: 16, fontWeight: 600 }}><Text>{user?.nickname || '用户'}</Text></View>
        <View style={{ fontSize: 12, color: '#999' }}><Text>{user?.phone || ''}</Text></View>
      </View>

      <View className="card">
        {menus.map(m => (
          <View
            key={m.label}
            className="flex-between"
            style={{ padding: '12px 0', borderBottom: '1px solid #f5f5f5' }}
            onClick={() => { if (m.path) navigate(m.path); }}
          >
            <View className="flex-row">
              <Text style={{ fontSize: 18 }}>{m.icon}</Text>
              <Text style={{ fontSize: 14 }}>{m.label}</Text>
            </View>
            <Text style={{ color: '#ccc' }}>›</Text>
          </View>
        ))}
      </View>

      <Button className="btn btn-outline" style={{ width: 'calc(100% - 24px)', margin: '0 12px', color: '#ff4d4f', borderColor: '#ff4d4f' }} onClick={() => { logout(); window.location.reload(); }}>退出登录</Button>
      <Text style={{ textAlign: 'center', fontSize: 10, color: '#ccc', marginTop: 16 }}>ClothesHub 用户端 v1.0</Text>
    </View>
  );
}
