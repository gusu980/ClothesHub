import { View, Text, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { tabBarStore } from '../store/tabBar'
import dashboardNormal from '../assets/tabbar/dashboard-normal.svg'
import dashboardActive from '../assets/tabbar/dashboard-active.svg'
import productNormal from '../assets/tabbar/product-normal.svg'
import productActive from '../assets/tabbar/product-active.svg'
import orderNormal from '../assets/tabbar/order-normal.svg'
import orderActive from '../assets/tabbar/order-active.svg'
import settingsNormal from '../assets/tabbar/settings-normal.svg'
import settingsActive from '../assets/tabbar/settings-active.svg'
import './index.scss'

const TABS = [
  { pagePath: '/pages/dashboard/index', text: '首页', normal: dashboardNormal, active: dashboardActive },
  { pagePath: '/pages/product/list', text: '商品', normal: productNormal, active: productActive },
  { pagePath: '/pages/order/list', text: '订单', normal: orderNormal, active: orderActive },
  { pagePath: '/pages/settings/index', text: '设置', normal: settingsNormal, active: settingsActive },
]

/**
 * R24 TabBar（基于全局 Store，与 user 端同步）
 */

export default function TabBar() {
  const [selected, setSelected] = useState(() => tabBarStore.selected)

  useEffect(() => {
    const unsubscribe = tabBarStore.subscribe((idx) => setSelected(idx))
    return unsubscribe
  }, [])

  const onTab = (path: string) => {
    const idx = TABS.findIndex((t) => t.pagePath === path)
    if (idx < 0) return
    if (tabBarStore.selected === idx) return

    tabBarStore.setSelected(idx)
    Taro.switchTab({ url: path })
  }

  return (
    <View className="neo-tabbar">
      <View className="neo-tabbar__pill" />
      {TABS.map((t, i) => (
        <View
          key={t.pagePath}
          className={`neo-tabbar__item ${selected === i ? 'is-active' : ''}`}
          onClick={() => onTab(t.pagePath)}
        >
          <View className="neo-tabbar__icon">
            <Image className="neo-tabbar__img" src={selected === i ? t.active : t.normal} mode="aspectFit" />
          </View>
          <Text className="neo-tabbar__label">{t.text}</Text>
        </View>
      ))}
    </View>
  )
}