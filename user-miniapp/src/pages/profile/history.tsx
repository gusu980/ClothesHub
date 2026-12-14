import { View, Text, Button, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useEffect, useState } from 'react';
import { getBrowseHistory, clearBrowseHistory, type IBrowseRecord } from '../../utils/browseHistory';
import boxIcon from '../../assets/icons/box.svg';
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
    <View>
      <PageHeader
        title="浏览足迹"
        fallbackUrl="/pages/profile/index"
        fallbackIsTab
      />

      {history.length > 0 && (
        <View className="flex-between" style={{ padding: '8px 16px' }}>
          <Text style={{ fontSize: 12, color: '#9A8C7E' }}>共 {history.length} 条</Text>
          <Button className="btn-ghost-text" style={{ padding: '4px 8px' }} onClick={handleClear}>
            清空
          </Button>
        </View>
      )}

      {history.map((h, i) => (
        <View key={`${h.productId}-${i}`} className="card flex-row" onClick={() => Taro.navigateTo({ url: '/pages/product/detail?id=' + h.productId })}>
          <View style={{ width: 70, height: 70, background: '#FBF6EC', border: '2px solid #16130F', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <Image src={h.image || boxIcon} style={{ width: 56, height: 56 }} mode="aspectFit" />
          </View>
          <View style={{ flex: 1, marginLeft: 10, overflow: 'hidden' }}>
            <View style={{ fontSize: 13 }}><Text numberOfLines={1}>{h.name}</Text></View>
            <View style={{ fontSize: 11, color: '#9A8C7E', marginTop: 4 }}>
              <Text>{h.price != null ? `¥${h.price} · ` : ''}{h.viewedAt}</Text>
            </View>
          </View>
          <Text style={{ color: '#c4b8a8' }}>›</Text>
        </View>
      ))}

      {history.length === 0 && (
        <View className="empty">
          <View className="icon"><Image src={boxIcon} className="icon-img" mode="aspectFit" /></View>
          <Text>还没有浏览记录</Text>
          <Text style={{ fontSize: 12, color: '#9A8C7E', marginTop: 6 }}>去首页逛逛吧</Text>
          <Button className="btn btn-outline btn-small" style={{ marginTop: 12 }} onClick={() => Taro.switchTab({ url: '/pages/home/index' })}>去逛逛</Button>
        </View>
      )}
    </View>
  );
}