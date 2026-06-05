import { View, Text } from '@tarojs/components'
import { Outlet, NavLink } from 'react-router-dom'

const tabs = [
  { path: '/products', label: '商品', icon: '📦' },
  { path: '/inventory', label: '库存', icon: '📋' },
  { path: '/orders', label: '订单', icon: '📝' },
  { path: '/pos', label: '收银', icon: '💳' },
  { path: '/settings', label: '我的', icon: '⚙️' },
]

export default function Layout() {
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
            <Text className="tab-icon">{t.icon}</Text>
            <Text>{t.label}</Text>
          </NavLink>
        ))}
      </View>
    </View>
  )
}
