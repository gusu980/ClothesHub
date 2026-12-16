import { useEffect } from 'react'
import { View, Text, Button, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useMerchantStore } from '../../store/merchantStore'
import productIcon from '../../assets/icons/product.svg'
import inventoryIcon from '../../assets/icons/inventory.svg'
import orderIcon from '../../assets/icons/order.svg'
import posIcon from '../../assets/icons/pos.svg'
import supplierIcon from '../../assets/icons/supplier.svg'
import adIcon from '../../assets/icons/ad.svg'
import activityIcon from '../../assets/icons/activity.svg'
import staffIcon from '../../assets/icons/staff.svg'
import avatarIcon from '../../assets/icons/avatar.svg'
import tagIcon from '../../assets/icons/tag.svg'
import chevronRightIcon from '../../assets/icons/chevron-right.svg'
import PageHeader from '../../components/PageHeader';

const subMenus = [
  { label: '商品管理', icon: productIcon, path: '/pages/product/list' },
  { label: '库存管理', icon: inventoryIcon, path: '/pages/inventory/list' },
  { label: '订单管理', icon: orderIcon, path: '/pages/order/list' },
  { label: '扫码收银', icon: posIcon, path: '/pages/pos/scan' },
  { label: '号码牌管理', icon: tagIcon, path: '/pages/plate/list' },
  { label: '供应商管理', icon: supplierIcon, path: '/pages/supplier/list' },
  { label: '广告位管理', icon: adIcon, path: '/pages/ad/list' },
  { label: '活动推送', icon: activityIcon, path: '/pages/activity/list' },
  { label: '员工管理', icon: staffIcon, path: '/pages/staff/list' },
]

export default function SettingsPage() {
  const { user, logout, init } = useMerchantStore()

  // 挂载时从 storage 重新同步登录态（store 初始值只在模块加载时读一次，
  // 401 登出等外部清缓存场景下 store 可能与实际不一致）
  useEffect(() => {
    init()
  }, [init])

  const handleNavigate = (path: string) => {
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

  const handleLogout = () => {
    Taro.showModal({
      title: '退出登录',
      content: '确认退出当前账号？',
      success: (res) => {
        if (res.confirm) {
          logout()
          Taro.reLaunch({ url: '/pages/login/index' })
        }
      },
    })
  }

  return (
    <View className="mp-page">
      {/* 页面标题 */}
      <PageHeader title="我的" showBack={false} />

      {/* 用户信息卡片 */}
      <View className="card profile-card">
        <Image className="profile-avatar" src={avatarIcon} mode="aspectFit" />
        <Text className="profile-name">{user?.name}</Text>
        <Text className="list-item-desc">
          {user?.tenantName} · {user?.role === 'owner' ? '店长' : user?.role}
        </Text>
      </View>

      {/* 功能菜单 */}
      <View className="card">
        <View className="card-header">
          <Text className="card-title">功能菜单</Text>
        </View>
        {subMenus.map(m => (
          <View
            key={m.path}
            className="list-item"
            onClick={() => handleNavigate(m.path)}
          >
            <View className="flex-between">
              <View className="flex-row">
                <Image className="menu-icon" src={m.icon} mode="aspectFit" />
                <Text className="list-item-title">{m.label}</Text>
              </View>
              <Image className="chevron" src={chevronRightIcon} mode="aspectFit" />
            </View>
          </View>
        ))}
      </View>

      {/* 其他设置 */}
      <View className="card">
        <View className="list-item">
          <View className="flex-between">
            <Text className="list-item-title">店铺信息</Text>
            <View className="flex-row">
              <Text className="list-item-desc">{user?.tenantName}</Text>
              <Image className="chevron" src={chevronRightIcon} mode="aspectFit" />
            </View>
          </View>
        </View>
        <View className="list-item">
          <View className="flex-between">
            <Text className="list-item-title">收款账号设置</Text>
            <Image className="chevron" src={chevronRightIcon} mode="aspectFit" />
          </View>
        </View>
        <View className="list-item">
          <View className="flex-between">
            <Text className="list-item-title">号码牌打印设置</Text>
            <Image className="chevron" src={chevronRightIcon} mode="aspectFit" />
          </View>
        </View>
      </View>

      {/* 退出登录 */}
      <View className="mt-6">
        <Button className="btn btn-danger btn-block" onClick={handleLogout}>
          退出登录
        </Button>
      </View>

      {/* 版本信息 */}
      <Text className="text-center text-muted mt-6 version-text">
        ClothesHub 商家端 v1.0
      </Text>
    </View>
  )
}
