import { View, Text, Image } from '@tarojs/components';
import { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { favoriteService } from '../../services/favorite.service';
import type { IFavorite } from '../../types/shared';
import heartIcon from '../../assets/icons/heart.svg';
import boxIcon from '../../assets/icons/box.svg';
import chevronIcon from '../../assets/icons/chevron-right.svg';
import PageHeader from '../../components/PageHeader';

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<IFavorite[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const res = await favoriteService.getList();
        // 兼容两种返回格式：直接数组 或 分页对象 { list: [...] }
        const data = res.data as any;
        setFavorites(Array.isArray(data) ? data : (data?.list || []));
      } catch {
        setFavorites([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFavorites();
  }, []);

  if (loading) {
    return (
      <View className="page">
        <PageHeader title="我的收藏" fallbackUrl="/pages/profile/index" fallbackIsTab />
        <View className="loading-state">
          <View className="loading-spinner" />
          <Text className="loading-text">加载中...</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="page">
      <PageHeader
        title="我的收藏"
        fallbackUrl="/pages/profile/index"
        fallbackIsTab
      />
      {favorites.length === 0 ? (
        <View className="empty-state">
          <View className="empty-state-icon"><Image src={heartIcon} className="empty-state-img" mode="aspectFit" /></View>
          <Text className="empty-state-title">暂无收藏</Text>
          <Text className="empty-state-desc">逛到心动的好物就点个心吧</Text>
        </View>
      ) : (
        favorites.map(f => (
          <View key={f.id} className="card flex-row" onClick={() => Taro.navigateTo({ url: '/pages/product/detail?id=' + f.productId })}>
            <View style={{ width: 80, height: 80, background: 'var(--color-bg)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Image src={boxIcon} style={{ width: 40, height: 40 }} mode="aspectFit" />
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ fontSize: 13, fontWeight: 500 }}><Text>商品 #{f.productId}</Text></View>
              <View style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}><Text>{f.createdAt}</Text></View>
            </View>
            <Image src={chevronIcon} className="chevron" mode="aspectFit" />
          </View>
        ))
      )}
    </View>
  );
}