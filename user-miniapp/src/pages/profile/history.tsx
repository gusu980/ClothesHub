import { View, Text, Button } from '@tarojs/components';
import { useNavigate } from 'react-router-dom';
import { getBrowseHistory } from '../../mock/data';

export default function HistoryPage() {
  const navigate = useNavigate();
  const history = getBrowseHistory();
  return (
    <View>
      <View className="page-header">
        <Button className="btn btn-outline btn-small" onClick={() => navigate('/profile')}>← 返回</Button>
        <Text style={{ marginTop: 8, fontSize: 18, color: '#333', fontWeight: 700 }}>浏览足迹</Text>
      </View>
      {history.map((h, i) => (
        <View key={i} className="card flex-row" onClick={() => navigate(`/products/${h.productId}`)}>
          <View style={{ width: 70, height: 70, background: '#f0f0f0', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>
            <Text>👗</Text>
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ fontSize: 13 }}><Text>{h.product?.name}</Text></View>
            <View style={{ fontSize: 11, color: '#999' }}><Text>{h.viewedAt}</Text></View>
          </View>
          <Text style={{ color: '#ccc' }}>›</Text>
        </View>
      ))}
    </View>
  );
}
