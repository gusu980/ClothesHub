import { View, Text, Image } from '@tarojs/components';
import giftIcon from '../../assets/icons/gift.svg';
import PageHeader from '../../components/PageHeader';

export default function ActivityPage() {
  return (
    <View className="page">
      <PageHeader
        title="活动专区"
        fallbackUrl="/pages/home/index"
        fallbackIsTab
      />
      <View className="card" style={{ textAlign: 'center', padding: 30, background: 'var(--brand, #FF5470)', color: '#fff' }}>
        <View style={{ fontSize: 40 }}><Image src={giftIcon} style={{ width: 40, height: 40 }} mode="aspectFit" /></View>
        <Text style={{ fontSize: 18, marginTop: 8, fontWeight: 700 }}>618年中大促</Text>
        <Text style={{ fontSize: 13, opacity: 0.8 }}>全场满200减30 · 新品8折</Text>
        <Text style={{ fontSize: 12, opacity: 0.7 }}>2026.06.01 - 2026.06.18</Text>
      </View>
      <View className="card">
        <Text className="card-section-title">当前活动</Text>
        {[
          { name: '全场8折', desc: '全场商品享受8折优惠', time: '2026.05.25-06.05' },
          { name: '满200减30', desc: '订单满200元立减30元', time: '2026.06.01-06.18' },
        ].map((a, i) => (
          <View key={i} style={{ padding: '10px 0', borderBottom: '1px solid var(--color-border-subtle)' }}>
            <View style={{ fontSize: 13, fontWeight: 500 }}><Text>{a.name}</Text></View>
            <View style={{ fontSize: 11, color: 'var(--color-text-muted)' }}><Text>{a.desc}</Text></View>
            <View style={{ fontSize: 10, color: 'var(--color-text-muted)' }}><Text>{a.time}</Text></View>
          </View>
        ))}
      </View>
    </View>
  );
}
