import { View, Text, Button } from '@tarojs/components';
import { useNavigate } from 'react-router-dom';

export default function ActivityPage() {
  const navigate = useNavigate();
  return (
    <View>
      <View className="page-header">
        <Button className="btn btn-outline btn-small" onClick={() => navigate(-1)}>← 返回</Button>
        <Text style={{ marginTop: 8, fontSize: 18, color: '#333', fontWeight: 700 }}>活动专区</Text>
      </View>
      <View className="card" style={{ textAlign: 'center', padding: 30, background: 'linear-gradient(135deg,#ff4d8f,#ff8a65)', color: '#fff' }}>
        <View style={{ fontSize: 40 }}><Text>🎉</Text></View>
        <Text style={{ fontSize: 18, marginTop: 8, fontWeight: 700 }}>618年中大促</Text>
        <Text style={{ fontSize: 13, opacity: 0.8 }}>全场满200减30 · 新品8折</Text>
        <Text style={{ fontSize: 12, opacity: 0.7 }}>2026.06.01 - 2026.06.18</Text>
      </View>
      <View className="card">
        <Text style={{ fontSize: 14, marginBottom: 8, fontWeight: 700 }}>当前活动</Text>
        {[
          { name: '全场8折', desc: '全场商品享受8折优惠', time: '2026.05.25-06.05' },
          { name: '满200减30', desc: '订单满200元立减30元', time: '2026.06.01-06.18' },
        ].map((a, i) => (
          <View key={i} style={{ padding: '10px 0', borderBottom: '1px solid #f5f5f5' }}>
            <View style={{ fontSize: 13, fontWeight: 500 }}><Text>{a.name}</Text></View>
            <View style={{ fontSize: 11, color: '#999' }}><Text>{a.desc}</Text></View>
            <View style={{ fontSize: 10, color: '#ccc' }}><Text>{a.time}</Text></View>
          </View>
        ))}
      </View>
    </View>
  );
}
