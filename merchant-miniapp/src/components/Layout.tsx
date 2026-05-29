import { Outlet, NavLink } from 'react-router-dom';

const tabs = [
  { path: '/products', label: '商品', icon: '📦' },
  { path: '/inventory', label: '库存', icon: '📋' },
  { path: '/orders', label: '订单', icon: '📝' },
  { path: '/pos', label: '收银', icon: '💳' },
  { path: '/settings', label: '我的', icon: '⚙️' },
];

export default function Layout() {
  return (
    <div className="app-container">
      <div className="app-content">
        <Outlet />
      </div>
      <div className="bottom-tab">
        {tabs.map((t) => (
          <NavLink
            key={t.path}
            to={t.path}
            className={({ isActive }: { isActive: boolean }) => `tab-item ${isActive ? 'active' : ''}`}
          >
            <div className="tab-icon">{t.icon}</div>
            <div>{t.label}</div>
          </NavLink>
        ))}
      </div>
    </div>
  );
}
