import { View } from '@tarojs/components'

/**
 * 布局组件 - 小程序版本
 * 注意：TabBar 由 app.config.ts 定义，微信原生渲染底部导航栏
 * 此组件作为可选的内容包装器使用
 */
interface LayoutProps {
  children?: React.ReactNode
}

export default function Layout({ children }: LayoutProps) {
  return (
    <View className="app-container">
      <View className="app-content">{children}</View>
    </View>
  )
}
