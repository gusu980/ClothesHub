import { useState, useEffect } from 'react'
import { View, Text, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useMerchantStore } from '../../store/merchantStore'
import { dashboardService } from '../../services/dashboard.service'
import type { IMerchantDashboard } from '../../types/shared'
import productIcon from '../../assets/icons/product.svg'
import inventoryIcon from '../../assets/icons/inventory.svg'
import posIcon from '../../assets/icons/pos.svg'
import orderIcon from '../../assets/icons/order.svg'
import adIcon from '../../assets/icons/ad.svg'
import activityIcon from '../../assets/icons/activity.svg'
import supplierIcon from '../../assets/icons/supplier.svg'
import staffIcon from '../../assets/icons/staff.svg'
import alertWarningIcon from '../../assets/icons/alert-warning.svg'
import alertSuccessIcon from '../../assets/icons/alert-success.svg'
import PageHeader from '../../components/PageHeader';

const quickActions = [
  { label: '商品管理', desc: '商品上下架', icon: productIcon, path: '/pages/product/list' },
  { label: '库存管理', desc: '出入库操作', icon: inventoryIcon, path: '/pages/inventory/list' },
  { label: '扫码收银', desc: 'POS 收银', icon: posIcon, path: '/pages/pos/scan' },
  { label: '订单管理', desc: '订单处理', icon: orderIcon, path: '/pages/order/list' },
  { label: '广告管理', desc: '广告投放', icon: adIcon, path: '/pages/ad/list' },
  { label: '活动推送', desc: '营销活动', icon: activityIcon, path: '/pages/activity/list' },
  { label: '供应商', desc: '供应商信息', icon: supplierIcon, path: '/pages/supplier/list' },
  { label: '员工管理', desc: '团队管理', icon: staffIcon, path: '/pages/staff/list' },
]

export default function DashboardPage() {
  const { user } = useMerchantStore()
  const [data, setData] = useState<IMerchantDashboard | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const handleNav = (path: string) => {
    const tabBarPages = [
      '/pages/dashboard/index',
      '/pages/product/list',
      '/pages/order/list',
      '/pages/settings/index',
    ]
    if (tabBarPages.includes(path)) {
      Taro.switchTab({ url: path })
    } else {
      Taro.navigateTo({ url: path })
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await dashboardService.getData()
      const serverData = (res.data || {}) as IMerchantDashboard
      setData({
        totalProducts: serverData.totalProducts || 0,
        activeProducts: serverData.activeProducts || 0,
        todayOrders: serverData.todayOrders || 0,
        totalRevenue: Number(serverData.totalRevenue) || 0,
        lowStock: serverData.lowStock || 0,
      })
    } catch (err: any) {
      setError(err.message || '加载看板数据失败')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <View className="loading-container">
        <Text>加载中...</Text>
      </View>
    )
  }

  if (error) {
    return (
      <View className="mp-page">
        <PageHeader title={user?.tenantName || '我的店铺'} showBack={false} />
        <View className="error-card">
          <Text>{error}</Text>
        </View>
      </View>
    )
  }

  const d = data || { totalProducts: 0, activeProducts: 0, todayOrders: 0, totalRevenue: 0, lowStock: 0 }
  const revenue = Number(d.totalRevenue) || 0

  return (
    <View className="mp-page">
      <PageHeader title={user?.tenantName || '我的店铺'} showBack={false} />

      {/* 欢迎横幅 */}
      <View className="welcome-banner">
        <Text className="welcome-title">{user?.tenantName || '我的店铺'}</Text>
        <Text className="welcome-subtitle">欢迎回来，{user?.name || '店长'}</Text>
      </View>

      {/* 数据统计 */}
      <View className="stats-section">
        <View className="section-header">
          <Text className="section-title">经营概览</Text>
          <Text className="section-badge">今日</Text>
        </View>
        <View className="stat-grid">
          <View className="stat-card">
            <Text className="stat-value">{d.totalProducts}</Text>
            <Text className="stat-label">商品总数</Text>
          </View>
          <View className="stat-card">
            <Text className="stat-value">{d.todayOrders}</Text>
            <Text className="stat-label">今日订单</Text>
          </View>
          <View className="stat-card">
            <Text className="stat-value success">¥{revenue.toLocaleString()}</Text>
            <Text className="stat-label">今日营收</Text>
          </View>
          <View className="stat-card">
            <Text className={`stat-value ${d.lowStock > 0 ? 'warning' : 'success'}`}>{d.lowStock}</Text>
            <Text className="stat-label">库存预警</Text>
          </View>
        </View>
      </View>

      {/* 快捷操作 */}
      <View className="card">
        <View className="card-header">
          <Text className="card-title">快捷操作</Text>
        </View>
        <View className="quick-actions-grid">
          {quickActions.map(item => (
            <View
              key={item.path}
              className="quick-action-item"
              onClick={() => handleNav(item.path)}
            >
              <Image className="action-icon" src={item.icon} mode="aspectFit" />
              <View className="action-content">
                <Text className="action-label">{item.label}</Text>
                <Text className="action-desc">{item.desc}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* 预警提醒 */}
      <View className="card">
        <View className="card-header">
          <Text className="card-title">预警提醒</Text>
        </View>
        {d.lowStock > 0 ? (
          <View className="alert-card warning">
            <Image className="alert-icon" src={alertWarningIcon} mode="aspectFit" />
            <View className="alert-content">
              <Text className="alert-title">{d.lowStock} 个商品库存不足</Text>
              <Text className="alert-desc">请及时补货，避免缺货影响销售</Text>
            </View>
          </View>
        ) : (
          <View className="alert-card success">
            <Image className="alert-icon" src={alertSuccessIcon} mode="aspectFit" />
            <View className="alert-content">
              <Text className="alert-title">库存情况良好</Text>
              <Text className="alert-desc">暂无库存预警，经营状态正常</Text>
            </View>
          </View>
        )}
      </View>
    </View>
  )
}
