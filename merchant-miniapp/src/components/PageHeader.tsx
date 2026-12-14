import { View, Text, Image } from '@tarojs/components';
import type { ReactNode } from 'react';
import Taro from '@tarojs/taro';
import { getNavBarPaddingTop } from '../utils/safeArea';
import arrowLeftIcon from '../assets/icons/arrow-left.svg';
import './PageHeader.scss';

interface PageHeaderProps {
  /** 居中标题文字 */
  title: string;
  /** 标题下方的副标题（可选，如「共 12 个订单」） */
  subtitle?: string;
  /** 标题左侧的小图标（可选，SVG 路径） */
  icon?: string;
  /** 是否显示返回按钮，默认 true */
  showBack?: boolean;
  /** 页面栈为空时的兜底跳转路径 */
  fallbackUrl?: string;
  /** 兜底跳转是否用 switchTab（目标为 tabBar 页面时必须为 true） */
  fallbackIsTab?: boolean;
  /** 右侧操作区（可选） */
  extra?: ReactNode;
  /** 头部下方紧接的附加内容（如搜索框、筛选栏） */
  children?: ReactNode;
}

/**
 * 统一页面头部导航栏（商家端）
 *
 * ┌────────────────────────────────────────┐
 * │ (状态栏，paddingTop 动态计算)            │
 * │  ‹返回      · 居中标题 ·      [⋯ ⊙]    │
 * ├────────────────────────────────────────┤
 * │  children（可选：搜索框/筛选栏）         │
 * └────────────────────────────────────────┘
 */
export default function PageHeader({
  title,
  subtitle,
  icon,
  showBack = true,
  fallbackUrl = '/pages/dashboard/index',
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
      <View className="ph-nav" style={{ paddingTop: getNavBarPaddingTop(44) }}>
        <View className="ph-slot ph-slot-left">
          {showBack && (
            <View className="ph-btn" onClick={handleBack} hoverClass="ph-btn-hover" hoverStayTime={80}>
              <Image src={arrowLeftIcon} className="ph-btn-icon" mode="aspectFit" />
            </View>
          )}
        </View>

        <View className="ph-title-box">
          {icon && <Image src={icon} className="ph-title-icon" mode="aspectFit" />}
          <Text className="ph-title">{title}</Text>
        </View>

        <View className="ph-slot ph-slot-right">{extra}</View>
      </View>

      {/* 副标题行（如「共 12 个订单」） */}
      {subtitle && (
        <View className="ph-subtitle-row">
          <Text className="ph-subtitle">{subtitle}</Text>
        </View>
      )}

      {children && <View className="ph-extra-row">{children}</View>}
    </View>
  );
}
