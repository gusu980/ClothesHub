/**
 * 全局 TabBar Store — 跨所有 tabBar 实例共享选中状态
 *
 * 为什么需要这个 Store：
 *   微信小程序的 custom-tab-bar 在每次 switchTab / navigateBack 时
 *   会销毁旧组件实例并创建新实例。R9-R23 所有方案都失败，
 *   因为都依赖「tabBar 组件自动感知路由变化」——但 Taro 的 useDidShow
 *   在 custom-tab-bar 中触发时序不可靠。
 *
 * 本方案的核心思路：
 *   1. 在小程序启动时（main.tsx）启动全局路由监听器
 *   2. 监听器独立于任何组件运行，通过 setInterval + Taro.onAppShow 主动感知
 *   3. 当路由变化时，通知所有订阅了 store 的 tabBar 实例
 *   4. tabBar 实例只负责：订阅 store + 渲染 + 点击时调用 store.setSelected
 *
 * 这样无论 tabBar 组件何时创建/销毁、useDidShow 是否触发、
 * getCurrentPages() 是否同步，最终状态都是正确的。
 */

import Taro from '@tarojs/taro'

/** 4 个 tabBar 索引 */
export const TAB_INDEX = {
  HOME: 0,
  PRODUCT: 1,
  CART: 2,
  PROFILE: 3,
} as const

export const TAB_PATHS = [
  '/pages/home/index',
  '/pages/product/list',
  '/pages/cart/index',
  '/pages/profile/index',
] as const

/** 从路由推导 tab 索引 */
export function resolveIndexFromRoute(): number {
  try {
    const pages = Taro.getCurrentPages()
    const route = pages[pages.length - 1]?.route || ''
    const fullPath = '/' + route
    const idx = TAB_PATHS.findIndex((p) => p === fullPath)
    return idx >= 0 ? idx : 0
  } catch {
    return 0
  }
}

type Listener = (idx: number) => void

class TabBarStore {
  private _selected = 0
  private _listeners = new Set<Listener>()
  private _intervalId: ReturnType<typeof setInterval> | null = null
  private _started = false

  /** 当前选中索引 */
  get selected(): number {
    return this._selected
  }

  /** 设置选中索引（用于点击 tab 时主动选择） */
  setSelected(idx: number): void {
    if (this._selected === idx) return
    this._selected = idx
    this._notify()
  }

  /** 从路由强制校正——任何时候调用都会更新 */
  syncFromRoute(): void {
    const idx = resolveIndexFromRoute()
    if (this._selected !== idx) {
      this._selected = idx
      this._notify()
    }
  }

  /** 订阅状态变化（订阅时立即同步当前值） */
  subscribe(fn: Listener): () => void {
    this._listeners.add(fn)
    // 立即同步一次，保证订阅者拿到最新值
    fn(this._selected)
    return () => {
      this._listeners.delete(fn)
    }
  }

  private _notify(): void {
    this._listeners.forEach((fn) => {
      try {
        fn(this._selected)
      } catch (e) {
        console.error('[TabBarStore] listener error:', e)
      }
    })
  }

  /**
   * 启动全局路由监听器。
   * 在小程序入口（main.tsx）调用一次。
   *
   * 三层机制：
   *   1. setInterval(1500ms) 兜底轮询——不依赖任何生命周期（降频省电，tab 高亮
   *      由点击 setSelected 即时更新，轮询只做兜底校正，1.5s 足够）
   *   2. Taro.onAppShow / onAppHide —— 前台时恢复轮询并同步，后台时暂停轮询
   *   3. 立即执行一次 —— 启动时初始化状态
   */
  startWatching(): void {
    if (this._started) return
    this._started = true

    // 1. 立即同步一次（处理冷启动）
    this.syncFromRoute()

    // 2. 兜底轮询（1500ms；app 隐藏时暂停，见 onAppHide）
    this._startPolling()

    // 3. App 生命周期：回前台同步 + 恢复轮询；退后台暂停轮询
    try {
      Taro.onAppShow(() => {
        this.syncFromRoute()
        this._startPolling()
      })
      Taro.onAppHide(() => {
        this._stopPolling()
      })
    } catch {
      // onAppShow/onAppHide 可能不可用，忽略（轮询已在运行）
    }
  }

  private _startPolling(): void {
    if (this._intervalId) return
    this._intervalId = setInterval(() => {
      this.syncFromRoute()
    }, 1500)
  }

  private _stopPolling(): void {
    if (this._intervalId) {
      clearInterval(this._intervalId)
      this._intervalId = null
    }
  }

  /** 停止监听（一般不需要，保留用于测试） */
  stopWatching(): void {
    this._stopPolling()
    this._started = false
  }
}

/** 全局单例 */
export const tabBarStore = new TabBarStore()

/**
 * 模块加载时立即启动监听。
 * 这个文件被 custom-tab-bar 组件 import，组件又在每个 tabBar 页面 wxml 中被引用，
 * 所以小程序启动后立即开始监听（远早于任何用户交互）。
 */
tabBarStore.startWatching()