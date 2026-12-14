import { View, Text, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { cartService } from '../services/cart.service'
import { tabBarStore } from '../store/tabBar'
import homeNormal from '../assets/tabbar/home-normal.svg'
import homeActive from '../assets/tabbar/home-active.svg'
import gridNormal from '../assets/tabbar/grid-normal.svg'
import gridActive from '../assets/tabbar/grid-active.svg'
import cartNormal from '../assets/tabbar/cart-normal.svg'
import cartActive from '../assets/tabbar/cart-active.svg'
import userNormal from '../assets/tabbar/user-normal.svg'
import userActive from '../assets/tabbar/user-active.svg'
import './index.scss'

const TABS = [
  { pagePath: '/pages/home/index', text: '首页', normal: homeNormal, active: homeActive },
  { pagePath: '/pages/product/list', text: '商品', normal: gridNormal, active: gridActive },
  { pagePath: '/pages/cart/index', text: '购物车', normal: cartNormal, active: cartActive },
  { pagePath: '/pages/profile/index', text: '我的', normal: userNormal, active: userActive },
]

/**
 * ─────────────────────────────────────────────────────
 * R24 TabBar（基于全局 Store）
 * ─────────────────────────────────────────────────────
 *
 * 状态管理彻底下沉到 App 级 Store：
 *   - tabBarStore 是单例，启动时由 main.tsx 启动路由监听
 *   - 监听器独立于任何组件生命周期运行
 *   - 路由变化 → store 更新 → 所有订阅的 tabBar 实例同步更新
 *
 * 组件本身只负责：
 *   1. 从 store 订阅选中索引
 *   2. 点击 tab 时调用 store.setSelected() + switchTab
 *   3. 渲染
 *
 * 不再依赖 useDidShow / getCurrentPages() 时序假设
 * ─────────────────────────────────────────────────────
 */

export default function TabBar() {
  const [selected, setSelected] = useState(() => tabBarStore.selected)
  const [cartCount, setCartCount] = useState(0)

  /* ─ 订阅全局 store：状态变化时自动更新 selected ─ */
  useEffect(() => {
    const unsubscribe = tabBarStore.subscribe((idx) => setSelected(idx))
    return unsubscribe
  }, [])

  /* ─ 拉取购物车数量（独立副作用，不依赖 store） ─ */
  useEffect(() => {
    const refresh = async () => {
      try {
        const res = await cartService.getList()
        setCartCount((res.data || []).length)
      } catch {
        setCartCount(0)
      }
    }
    refresh()
    // 路由变化时刷新（store 变化时连带触发）
    const unsubscribe = tabBarStore.subscribe(() => {
      refresh()
    })
    return unsubscribe
  }, [])

  const onTab = (path: string) => {
    const idx = TABS.findIndex((t) => t.pagePath === path)
    if (idx < 0) return
    if (tabBarStore.selected === idx) return

    // ① 立即写入全局 store
    tabBarStore.setSelected(idx)
    // ② switchTab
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
            {t.pagePath === '/pages/cart/index' && cartCount > 0 && (
              <Text className="neo-tabbar__badge">{cartCount > 99 ? '99+' : cartCount}</Text>
            )}
          </View>
          <Text className="neo-tabbar__label">{t.text}</Text>
        </View>
      ))}
    </View>
  )
}