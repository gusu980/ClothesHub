import { View, Text, Image } from '@tarojs/components';
import type { ReactNode } from 'react';
import Taro from '@tarojs/taro';
import { getNavBarPaddingTop } from '../utils/safeArea';
import arrowLeftIcon from '../assets/icons/arrow-left.svg';
import './PageHeader.scss';

interface PageHeaderProps {
  /** 居中标题文字 */
  title: string;
  /** 标题左侧的小图标（可选，SVG 路径） */
  icon?: string;
  /** 是否显示返回按钮，默认 true */
  showBack?: boolean;
  /**
   * 返回按钮的兜底路径。
   * 页面栈为空时（如从分享链接直接进入）跳转到此路径。
   */
  fallbackUrl?: string;
  /** 兜底跳转是否用 switchTab（目标为 tabBar 页面时必须为 true） */
  fallbackIsTab?: boolean;
  /** 右侧操作区（可选，如收藏、分享按钮） */
  extra?: ReactNode;
  /** 头部下方紧接的附加内容（如搜索框、筛选栏），会共享同一白色容器 */
  children?: ReactNode;
}

/**
 * 统一页面头部导航栏
 *
 * 布局规范（与胶囊按钮同行，右侧留白避让）：
 * ┌────────────────────────────────────────┐
 * │ (状态栏，paddingTop 动态计算)            │
 * │  ‹返回      · 居中标题 ·      [⋯ ⊙]    │
 * ├────────────────────────────────────────┤
 * │  children（可选：搜索框/筛选栏）         │
 * └────────────────────────────────────────┘
 *
 * 关键设计决策：
 * - 标题用 absolute + translateX(-50%) 实现【真居中】，不受左右两侧宽度影响
 * - 右侧固定预留 100PX 给微信胶囊按钮，比动态计算更稳定
 * - 返回/操作按钮点击热区 ≥ 40×44PX，满足无障碍最小触摸目标
 */
export default function PageHeader({
  title,
  icon,
  showBack = true,
  fallbackUrl = '/pages/home/index',
  fallbackIsTab = false,
  extra,
  children,
}: PageHeaderProps) {
  const handleBack = () => {
    const pages = Taro.getCurrentPages();
    if (pages.length > 1) {
      Taro.navigateBack();
    } else if (fallbackIsTab) {
      Taro.switchTab({ url: fallbackUrl });
    } else {
      Taro.redirectTo({ url: fallbackUrl });
    }
  };

  return (
    <View className="ph-wrap">
      {/* 第 1 行：导航栏 */}
      <View className="ph-nav" style={{ paddingTop: getNavBarPaddingTop(44) }}>
        {/* 左：返回按钮（占位保证标题居中稳定） */}
        <View className="ph-slot ph-slot-left">
          {showBack && (
            <View className="ph-btn" onClick={handleBack} hoverClass="ph-btn-hover" hoverStayTime={80}>
              <Image src={arrowLeftIcon} className="ph-btn-icon" mode="aspectFit" />
            </View>
          )}
        </View>

        {/* 中：真居中标题 */}
        <View className="ph-title-box">
          {icon && <Image src={icon} className="ph-title-icon" mode="aspectFit" />}
          <Text className="ph-title">{title}</Text>
        </View>

        {/* 右：操作区（胶囊左侧的可用空间） */}
        <View className="ph-slot ph-slot-right">{extra}</View>
      </View>

      {/* 第 2 行：可选附加内容（搜索框 / 筛选栏等） */}
      {children && <View className="ph-extra-row">{children}</View>}
    </View>
  );
}
