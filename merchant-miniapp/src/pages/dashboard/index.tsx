import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMerchantStore } from '../../store/merchantStore';
import { dashboardService } from '../../services/dashboard.service';
import type { IMerchantDashboard } from '@clotheshub/shared';

const quickActions = [
  { label: '商品管理', icon: '📦', path: '/products' },
  { label: '库存管理', icon: '📋', path: '/inventory' },
  { label: '扫码收银', icon: '💳', path: '/pos' },
  { label: '订单管理', icon: '📝', path: '/orders' },
  { label: '广告管理', icon: '📢', path: '/ads' },
  { label: '活动推送', icon: '🎉', path: '/activities' },
  { label: '供应商', icon: '🏭', path: '/suppliers' },
  { label: '员工管理', icon: '👥', path: '/staff' },
  { label: '店铺设置', icon: '⚙️', path: '/settings' },
];

export default function DashboardPage() {
  const { user } = useMerchantStore();
  const navigate = useNavigate();
  const [data, setData] = useState<IMerchantDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await dashboardService.getData();
      setData(res.data);
    } catch (err: any) {
      setError(err.message || '加载看板数据失败');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</div>;
  }

  if (error) {
    return (
      <div>
        <div className="page-header"><h2>{user?.tenantName || '我的店铺'}</h2></div>
        <div className="card" style={{ color: '#ff4d4f', fontSize: 13 }}>{error}</div>
      </div>
    );
  }

  const d = data || { totalProducts: 0, activeProducts: 0, todayOrders: 0, totalRevenue: 0, lowStock: 0 };

  return (
    <div>
      <div className="page-header"><h2>{user?.tenantName || '我的店铺'}</h2><p>欢迎回来，{user?.name}</p></div>
      <div className="stat-grid">
        <div className="stat-item"><div className="val">{d.totalProducts}</div><div className="lbl">商品总数</div></div>
        <div className="stat-item"><div className="val">{d.activeProducts}</div><div className="lbl">在售商品</div></div>
        <div className="stat-item"><div className="val">{d.todayOrders}</div><div className="lbl">待处理订单</div></div>
        <div className="stat-item"><div className="val">¥{d.totalRevenue.toLocaleString()}</div><div className="lbl">总营收</div></div>
      </div>
      <div className="card"><div className="card-header"><h3>快捷操作</h3></div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}}>
          {quickActions.map(item=>(
            <div key={item.path} style={{textAlign:'center',padding:'10px 4px',background:'#f8f9ff',borderRadius:8,cursor:'pointer'}} onClick={()=>navigate(item.path)}>
              <div style={{fontSize:24}}>{item.icon}</div><div style={{fontSize:11,color:'#666',marginTop:4}}>{item.label}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="card"><div className="card-header"><h3>预警提醒</h3></div>
        {d.lowStock>0?<p style={{fontSize:13,color:'#fa8c16'}}>⚠️ {d.lowStock} 个商品库存不足，请及时补货</p>:<p style={{fontSize:13,color:'#52c41a'}}>✅ 库存情况良好</p>}
      </div>
    </div>
  );
}
