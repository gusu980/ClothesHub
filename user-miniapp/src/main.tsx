import './app'
import { tabBarStore } from './store/tabBar'

// 启动全局 tabBar 路由监听（在所有页面/组件创建之前）
// 这是 R24 修复的核心：让 selected 状态的感知独立于任何组件生命周期
tabBarStore.startWatching()