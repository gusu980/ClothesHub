import { useState, useEffect } from 'react'
import { View, Text, Button } from '@tarojs/components'
import { useNavigate } from 'react-router-dom'
import { useMerchantStore } from '../../store/merchantStore'
import { dashboardService } from '../../services/dashboard.service'
import type { IMerchantDashboard } from '@clotheshub/shared'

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
]

export default function DashboardPage() {
  const { user } = useMerchantStore()
  const navigate = useNavigate()
  const [data, setData] = useState<IMerchantDashboard | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await dashboardService.getData()
      setData(res.data)
    } catch (err: any) {
      setError(err.message || '加载看板数据失败')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <View style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</View>
  }

  if (error) {
    return (
      <View>
        <View className="page-header">
          <Text style={{ fontSize: 18, color: '#333', marginBottom: 2, fontWeight: 'bold' }}>{user?.tenantName || '我的店铺'}</Text>
        </View>
        <View className="card" style={{ color: '#ff4d4f', fontSize: 13 }}>{error}</View>
      </View>
    )
  }

  const d = data || { totalProducts: 0, activeProducts: 0, todayOrders: 0, totalRevenue: 0, lowStock: 0 }

  return (
    <View>
      <View className="page-header">
        <Text style={{ fontSize: 18, color: '#333', marginBottom: 2, fontWeight: 'bold' }}>{user?.tenantName || '我的店铺'}</Text>
        <Text style={{ fontSize: 12, color: '#999' }}>欢迎回来，{user?.name}</Text>
      </View>
      <View className="stat-grid">
        <View className="stat-item">
          <Text className="val">{d.totalProducts}</Text>
          <Text className="lbl">商品总数</Text>
        </View>
        <View className="stat-item">
          <Text className="val">{d.activeProducts}</Text>
          <Text className="lbl">在售商品</Text>
        </View>
        <View className="stat-item">
          <Text className="val">{d.todayOrders}</Text>
          <Text className="lbl">待处理订单</Text>
        </View>
        <View className="stat-item">
          <Text className="val">¥{d.totalRevenue.toLocaleString()}</Text>
          <Text className="lbl">总营收</Text>
        </View>
      </View>
      <View className="card">
        <View className="card-header">
          <Text style={{ fontSize: 15, color: '#333', fontWeight: 'bold' }}>快捷操作</Text>
        </View>
        <View style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}}>
          {quickActions.map(item=>(
            <View key={item.path} style={{textAlign:'center',padding:'10px 4px',background:'#f8f9ff',borderRadius:8,cursor:'pointer'}} onClick={()=>navigate(item.path)}>
              <Text style={{fontSize:24}}>{item.icon}</Text>
              <Text style={{fontSize:11,color:'#666',marginTop:4}}>{item.label}</Text>
            </View>
          ))}
        </View>
      </View>
      <View className="card">
        <View className="card-header">
          <Text style={{ fontSize: 15, color: '#333', fontWeight: 'bold' }}>预警提醒</Text>
        </View>
        {d.lowStock>0
          ? <Text style={{fontSize:13,color:'#fa8c16'}}>⚠️ {d.lowStock} 个商品库存不足，请及时补货</Text>
          : <Text style={{fontSize:13,color:'#52c41a'}}>✅ 库存情况良好</Text>
        }
      </View>
    </View>
  )
}
