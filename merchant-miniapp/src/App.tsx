import type { PropsWithChildren } from 'react'
import './styles/global.scss'

/**
 * Taro 小程序入口 App 组件
 * 注意：小程序端不能使用 react-router-dom 的 <Routes>
 * 每个页面由 app.config.ts 定义，Taro 框架自动加载对应页面组件
 */
export default function App({ children }: PropsWithChildren) {
  return children as React.ReactNode
}
