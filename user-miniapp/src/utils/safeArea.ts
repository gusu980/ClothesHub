import Taro from '@tarojs/taro'

/**
 * 获取窗口信息（同步，首屏可用）
 */
function getWindowInfo(): any {
  try {
    const getter = (Taro as any).getWindowInfo
    return getter ? getter.call(Taro) : (Taro as any).getSystemInfoSync()
  } catch {
    return null
  }
}

/**
 * 获取胶囊按钮布局信息（同步）
 */
function getMenuButton(): any {
  try {
    return Taro.getMenuButtonBoundingClientRect()
  } catch {
    return null
  }
}

/**
 * 返回自定义导航栏区域对应的 rpx 字符串，用于内联 style 的 padding-top。
 *
 * 计算逻辑（与胶囊按钮垂直居中对齐）：
 *   paddingTop = 胶囊.top + (胶囊.height - 内容高度) / 2
 *
 * 单位：返回 rpx 字符串。rpx 在小程序里按屏幕宽度自适应（750rpx = 屏宽），
 *       所以 px*2 在任何设备上都正确还原为对应物理 px（designWidth=750）。
 *
 * 健壮性：
 *   - getMenuButtonBoundingClientRect() 在首屏布局完成前可能返回 top:0，
 *     若直接代入公式会得到【负值 padding】，把内容拉进状态栏/胶囊区 → 重叠。
 *     因此必须守卫 top>0，否则回退到 statusBarHeight + 偏移。
 *   - 最终结果与 statusBarHeight 取 max，确保永不进入状态栏。
 */
export function getNavBarPaddingTop(contentHeightPx: number = 44): string {
  const info = getWindowInfo()
  const statusBarHeight =
    info && typeof info.statusBarHeight === 'number' ? info.statusBarHeight : 20

  const btn = getMenuButton()
  let paddingTopPx: number

  if (btn && typeof btn.top === 'number' && btn.top > 0 && typeof btn.height === 'number' && btn.height > 0) {
    // 内容垂直中心 = 胶囊垂直中心
    paddingTopPx = btn.top + (btn.height - contentHeightPx) / 2
  } else {
    // 兜底：状态栏下方约 6px（胶囊位置）
    paddingTopPx = statusBarHeight + 6
  }

  // 永不进入状态栏区域
  if (paddingTopPx < statusBarHeight) paddingTopPx = statusBarHeight

  return `${Math.round(paddingTopPx * 2)}rpx`
}

/** 兼容旧名：返回基于胶囊对齐的导航栏 padding（默认内容高度 44px） */
export function getStatusBarRpx(): string {
  return getNavBarPaddingTop(44)
}

/**
 * 返回右侧安全边距（rpx 字符串），用于内联 style 的 paddingRight。
 * 确保内容不与右上角胶囊按钮（… ○）重叠。
 *
 * 计算：屏幕宽度 - 胶囊.right = 胶囊右侧到屏幕右边缘的距离。
 *        再加一点呼吸间距（8px），确保内容不会紧贴胶囊。
 */
export function getNavBarRightPadding(breathing = 28): string {
  const info = getWindowInfo()
  const screenWidth = info && typeof info.windowWidth === 'number' ? info.windowWidth : 375
  const btn = getMenuButton()
  if (btn && typeof btn.right === 'number' && btn.right > 0) {
    // 胶囊右侧到屏幕边缘的距离 + 胶囊自身宽度 + 呼吸间距
    // = 确保内容左边缘不会侵入胶囊按钮的任何部分
    const capsuleWidth = typeof btn.width === 'number' && btn.width > 0 ? btn.width : 87
    const paddingRightPx = screenWidth - btn.right + capsuleWidth + breathing
    return `${Math.round(paddingRightPx * 2)}rpx`
  }
  // 兜底：留出约 180rpx（≈90px，足够容纳胶囊+间距）
  return '180rpx'
}
