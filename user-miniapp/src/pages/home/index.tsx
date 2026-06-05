import { View, Text } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { homeService } from '../../services/home.service';
import { productService } from '../../services/product.service';
import type { IProduct } from '@clotheshub/shared';

interface HomeCategory { id: number; name: string; icon: string }

const DEFAULT_CATEGORIES: HomeCategory[] = [
  { id: 1, name: '童装', icon: '👶' },
  { id: 2, name: '裙装', icon: '👗' },
  { id: 3, name: '裤装', icon: '👖' },
  { id: 4, name: '外套', icon: '🧥' },
  { id: 5, name: '上衣', icon: '👚' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [banners, setBanners] = useState<{ id: number; title: string }[]>([]);
  const [hotProducts, setHotProducts] = useState<IProduct[]>([]);
  const [newProducts, setNewProducts] = useState<IProduct[]>([]);
  const [categories] = useState<HomeCategory[]>(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await homeService.getData();
        const data = res.data;
        setBanners(data.banners || []);
        setHotProducts(data.hotProducts || []);
        setNewProducts(data.newProducts || []);
      } catch {
        try {
          const hotRes = await productService.getList({ page: 1, pageSize: 4 });
          setHotProducts(hotRes.data.list);
          const newRes = await productService.getList({ page: 1, pageSize: 4 });
          setNewProducts(newRes.data.list);
        } catch {
          // Silently fail
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <View>
      <View className="page-header">
        <View style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 18, color: '#333', fontWeight: 700 }}>ClothesHub</Text>
          <View
            onClick={() => navigate('/search')}
            style={{
              flex: 1, margin: '0 12px', padding: '8px 16px', background: '#f0f0f0',
              borderRadius: 20, fontSize: 13, color: '#999',
            }}
          >
            <Text>🔍 搜索商品</Text>
          </View>
        </View>
      </View>

      {loading ? (
        <View className="empty" style={{ padding: 40 }}>
          <View style={{ fontSize: 24 }}><Text>⏳</Text></View>
          <View style={{ marginTop: 8, color: '#999' }}><Text>加载中...</Text></View>
        </View>
      ) : (
        <>
          <View style={{ padding: '0 12px' }}>
            <View className="banner" onClick={() => navigate('/activity')}>
              <Text>{banners[0]?.title || '618年中大促'}</Text>
            </View>
          </View>

          <View className="section">
            <View className="section-header"><Text style={{ fontSize: 16, color: '#333', fontWeight: 700 }}>分类导航</Text></View>
            <View className="category-scroll">
              {categories.map(c => (
                <View key={c.id} className="category-item" onClick={() => navigate(`/products?categoryId=${c.id}`)}>
                  <View className="cat-icon"><Text>{c.icon}</Text></View>
                  <View className="cat-name"><Text>{c.name}</Text></View>
                </View>
              ))}
            </View>
          </View>

          <View className="section">
            <View className="section-header">
              <Text style={{ fontSize: 16, color: '#333', fontWeight: 700 }}>🔥 热销爆款</Text>
              <Text style={{ fontSize: 12, color: '#999' }} onClick={() => navigate('/products')}>更多 ›</Text>
            </View>
            <View className="product-grid">
              {hotProducts.map(p => (
                <View key={p.id} className="product-card" onClick={() => navigate(`/products/${p.id}`)}>
                  <View className="img-placeholder"><Text>{p.tryonEnabled ? '✨' : '👗'}</Text></View>
                  <View className="info">
                    <View className="name"><Text>{p.name}</Text></View>
                    <View className="price-row">
                      <Text className="price">¥{p.price}</Text>
                      {p.originalPrice && <Text className="original">¥{p.originalPrice}</Text>}
                    </View>
                    <View className="sold"><Text>已售{p.soldCount}</Text></View>
                  </View>
                </View>
              ))}
            </View>
          </View>

          <View className="section">
            <View className="section-header"><Text style={{ fontSize: 16, color: '#333', fontWeight: 700 }}>🆕 新品上架</Text></View>
            <View className="product-grid">
              {newProducts.map(p => (
                <View key={p.id} className="product-card" onClick={() => navigate(`/products/${p.id}`)}>
                  <View className="img-placeholder"><Text>🆕</Text></View>
                  <View className="info">
                    <View className="name"><Text>{p.name}</Text></View>
                    <View className="price-row"><Text className="price">¥{p.price}</Text></View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </>
      )}
    </View>
  );
}
