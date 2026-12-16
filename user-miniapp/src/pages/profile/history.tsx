import { View, Text, Button, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useEffect, useState } from 'react';
import { getBrowseHistory, clearBrowseHistory, type IBrowseRecord } from '../../utils/browseHistory';
import boxIcon from '../../assets/icons/box.svg';
import chevronIcon from '../../assets/icons/chevron-right.svg';
import PageHeader from '../../components/PageHeader';

/**
 * 浏览足迹
 *
 * 浏览记录属于**本机个人数据**，不上传服务端：
 * 既符合隐私最小化原则，也避免为低价值功能引入后端存储与接口。
 * 记录在商品详情页浏览时写入（见 utils/browseHistory.ts）。
 */
export default function HistoryPage() {
  const [history, setHistory] = useState<IBrowseRecord[]>([]);

  // 每次进入页面重新读取（从商品详情返回后能看到最新记录）
  useEffect(() => {
    setHistory(getBrowseHistory());
  }, []);

  const handleClear = async () => {
    const res = await Taro.showModal({
      title: '清空浏览记录',
      content: '确定要清空全部浏览足迹吗？',
      confirmText: '清空',
      cancelText: '取消',
    });
    if (res.confirm) {
      clearBrowseHistory();
      setHistory([]);
      Taro.showToast({ title: '已清空', icon: 'none' });
    }
  };

  return (
    <View className="page">
      <PageHeader
        title="浏览足迹"
        fallbackUrl="/pages/profile/index"
        fallbackIsTab
      />

      {history.length > 0 && (
        <View className="flex-between" style={{ padding: '8px var(--space-4)' }}>
          <Text style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>共 {history.length} 条</Text>
          <Button className="btn btn-ghost" onClick={handleClear}>
            清空
          </Button>
        </View>
      )}

      {history.map((h, i) => (
        <View key={`${h.productId}-${i}`} className="card flex-row" onClick={() => Taro.navigateTo({ url: '/pages/product/detail?id=' + h.productId })}>
          <View style={{ width: 70, height: 70, background: 'var(--color-bg)', border: '2px solid var(--ink)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <Image src={h.image || boxIcon} style={{ width: 56, height: 56 }} mode="aspectFit" />
          </View>
          <View style={{ flex: 1, marginLeft: 10, overflow: 'hidden' }}>
            <View style={{ fontSize: 13 }}><Text numberOfLines={1}>{h.name}</Text></View>
            <View style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>
              <Text>{h.price != null ? `¥${h.price} · ` : ''}{h.viewedAt}</Text>
            </View>
          </View>
          <Image src={chevronIcon} className="chevron" mode="aspectFit" />
        </View>
      ))}

      {history.length === 0 && (
        <View className="empty-state">
          <View className="empty-state-icon"><Image src={boxIcon} className="empty-state-img" mode="aspectFit" /></View>
          <Text className="empty-state-title">还没有浏览记录</Text>
          <Text className="empty-state-desc">去首页逛逛吧</Text>
          <Button className="btn btn-outline btn-sm" style={{ marginTop: 16 }} onClick={() => Taro.switchTab({ url: '/pages/home/index' })}>去逛逛</Button>
        </View>
      )}
    </View>
  );
}