import { View, Text, Button } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { favoriteService } from '../../services/favorite.service';
import type { IFavorite } from '@clotheshub/shared';

export default function FavoritesPage() {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<IFavorite[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const res = await favoriteService.getList();
        setFavorites(res.data || []);
      } catch {
        setFavorites([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFavorites();
  }, []);

  if (loading) {
    return <View className="empty"><View className="icon"><Text>⏳</Text></View><Text>加载中...</Text></View>;
  }

  return (
    <View>
      <View className="page-header">
        <Button className="btn btn-outline btn-small" onClick={() => navigate('/profile')}>← 返回</Button>
        <Text style={{ marginTop: 8, fontSize: 18, color: '#333', fontWeight: 700 }}>我的收藏</Text>
      </View>
      {favorites.length === 0 ? (
        <View className="empty"><View className="icon"><Text>❤️</Text></View><Text>暂无收藏</Text></View>
      ) : (
        favorites.map(f => (
          <View key={f.id} className="card flex-row" onClick={() => navigate(`/products/${f.productId}`)}>
            <View style={{ width: 80, height: 80, background: '#f0f0f0', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}>
              <Text>👗</Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ fontSize: 13, fontWeight: 500 }}><Text>商品 #{f.productId}</Text></View>
              <View style={{ fontSize: 12, color: '#999', marginTop: 4 }}><Text>{f.createdAt}</Text></View>
            </View>
            <Text style={{ color: '#ccc' }}>›</Text>
          </View>
        ))
      )}
    </View>
  );
}
