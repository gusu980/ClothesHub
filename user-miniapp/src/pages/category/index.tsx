import { View, Text } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { productService } from '../../services/product.service';
import type { IProduct } from '@clotheshub/shared';

const allCategories = [
  { id: 1, name: '童装', icon: '👶' },
  { id: 2, name: '裙装', icon: '👗' },
  { id: 3, name: '裤装', icon: '👖' },
  { id: 4, name: '外套', icon: '🧥' },
  { id: 5, name: '上衣', icon: '👚' },
];

export default function CategoryPage() {
  const navigate = useNavigate();
  const [activeCat, setActiveCat] = useState(0);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params: Record<string, unknown> = { page: 1, pageSize: 20 };
        if (activeCat) params.categoryId = activeCat;
        const res = await productService.getList(params as any);
        setProducts(res.data.list);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [activeCat]);

  return (
    <View>
      <View className="search-bar" style={{ padding: '12px' }}>
        <View
          onClick={() => navigate('/search')}
          style={{ padding: '10px 12px', background: '#f0f0f0', borderRadius: 20, fontSize: 14, color: '#999' }}
        >
          <Text>🔍 搜索商品</Text>
        </View>
      </View>
      <View style={{ display: 'flex', height: 'calc(100vh - 170px)' }}>
        <View style={{ width: 80, background: '#f8f8f8', overflowY: 'auto' }}>
          {allCategories.map(c => (
            <View
              key={c.id}
              onClick={() => setActiveCat(c.id)}
              style={{
                padding: '14px 8px', textAlign: 'center', fontSize: 13,
                color: activeCat === c.id ? '#ff4d8f' : '#666',
                background: activeCat === c.id ? '#fff' : 'transparent',
                borderLeft: activeCat === c.id ? '3px solid #ff4d8f' : '3px solid transparent',
              }}
            >
              <Text>{c.icon} {c.name}</Text>
            </View>
          ))}
        </View>
        <View style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
          {loading ? (
            <View className="empty" style={{ padding: 40 }}>
              <View style={{ fontSize: 24 }}><Text>⏳</Text></View>
              <View style={{ marginTop: 8, color: '#999' }}><Text>加载中...</Text></View>
            </View>
          ) : products.length === 0 ? (
            <View className="empty"><View className="icon"><Text>📦</Text></View><Text>暂无商品</Text></View>
          ) : (
            <View className="product-grid" style={{ gridTemplateColumns: 'repeat(2,1fr)', padding: 0 }}>
              {products.map(p => (
                <View key={p.id} className="product-card" onClick={() => navigate(`/products/${p.id}`)}>
                  <View className="img-placeholder" style={{ height: 150 }}><Text>{p.tryonEnabled ? '✨' : '👗'}</Text></View>
                  <View className="info">
                    <View className="name"><Text>{p.name}</Text></View>
                    <View className="price-row"><Text className="price">¥{p.price}</Text></View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </View>
    </View>
  );
}
