/**
 * 全局 TabBar Store — 商家端
 */

import Taro from '@tarojs/taro'

export const TAB_PATHS = [
  '/pages/dashboard/index',
  '/pages/product/list',
  '/pages/order/list',
  '/pages/settings/index',
] as const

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

  get selected(): number {
    return this._selected
  }

  setSelected(idx: number): void {
    if (this._selected === idx) return
    this._selected = idx
    this._notify()
  }

  syncFromRoute(): void {
    const idx = resolveIndexFromRoute()
    if (this._selected !== idx) {
      this._selected = idx
      this._notify()
    }
  }

  subscribe(fn: Listener): () => void {
    this._listeners.add(fn)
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

  startWatching(): void {
    if (this._started) return
    this._started = true
    this.syncFromRoute()
    // 路由轮询兜底（自定义 tabBar 在部分场景下 onAppShow 不足以捕获切页）。
    // 频率不宜过高：1500ms 已能覆盖切 tab 的感知需求，500ms 会造成持续 CPU 唤醒耗电。
    this._intervalId = setInterval(() => {
      this.syncFromRoute()
    }, 1500)
    // 回前台时立即同步一次，降低轮询间隔带来的感知延迟
    try {
      Taro.onAppShow(() => {
        this.syncFromRoute()
      })
    } catch {
      // ignore
    }
  }

  stopWatching(): void {
    if (this._intervalId) {
      clearInterval(this._intervalId)
      this._intervalId = null
    }
    this._started = false
  }
}

export const tabBarStore = new TabBarStore()

// 模块加载时立即启动监听
tabBarStore.startWatching()