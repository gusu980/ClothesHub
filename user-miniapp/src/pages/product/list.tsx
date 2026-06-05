import { View, Text, Button } from '@tarojs/components';
import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { productService } from '../../services/product.service';
import type { IProduct } from '@clotheshub/shared';

const DEFAULT_CATEGORIES: { id: number; name: string }[] = [
  { id: 1, name: '童装' },
  { id: 2, name: '裙装' },
  { id: 3, name: '裤装' },
  { id: 4, name: '外套' },
  { id: 5, name: '上衣' },
];

const SORT_OPTIONS = [
  { label: '综合', value: '' },
  { label: '销量', value: 'soldCount' },
  { label: '价格↑', value: 'priceAsc' },
  { label: '价格↓', value: 'priceDesc' },
];

const PRICE_RANGES = [
  { label: '不限', min: 0, max: 0 },
  { label: '0-100', min: 0, max: 100 },
  { label: '100-200', min: 100, max: 200 },
  { label: '200-400', min: 200, max: 400 },
  { label: '400以上', min: 400, max: 0 },
];

export default function ProductListPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialCategoryId = Number(searchParams.get('categoryId')) || 0;

  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [_total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [sort, setSort] = useState('');
  const [priceRange, setPriceRange] = useState(0);
  const [showFilter, setShowFilter] = useState(false);

  const [categories] = useState<{ id: number; name: string }[]>(DEFAULT_CATEGORIES);

  const pageSize = 10;

  const fetchProducts = useCallback(async (pageNum: number, reset: boolean = false) => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = { page: pageNum, pageSize };
      if (categoryId) params.categoryId = categoryId;
      if (sort === 'soldCount') params.sortBy = 'soldCount';
      if (sort === 'priceAsc') params.sortBy = 'price';
      if (sort === 'priceDesc') params.sortBy = 'price';

      const priceConfig = PRICE_RANGES[priceRange];
      if (priceConfig.min > 0) params.minPrice = priceConfig.min;
      if (priceConfig.max > 0) params.maxPrice = priceConfig.max;

      const res = await productService.getList(params as any);
      const list = res.data.list;
      setProducts(reset ? list : [...products, ...list]);
      setTotal(res.data.total);
      setHasMore(list.length >= pageSize);
      setPage(pageNum);
    } catch {
      if (reset) setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [categoryId, sort, priceRange, products, pageSize]);

  useEffect(() => {
    fetchProducts(1, true);
  }, [categoryId, sort, priceRange]);

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      fetchProducts(page + 1);
    }
  };

  return (
    <View>
      {/* 顶部导航 */}
      <View style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #f0f0f0' }}>
        <Button className="btn btn-outline btn-small" onClick={() => navigate(-1)}>←</Button>
        <Text style={{ flex: 1, fontSize: 16, fontWeight: 600 }}>商品列表</Text>
        <Text style={{ fontSize: 13, color: '#999' }} onClick={() => setShowFilter(!showFilter)}>🔧 筛选</Text>
      </View>

      {/* 筛选面板 */}
      {showFilter && (
        <View style={{ padding: '12px', background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
          <View style={{ marginBottom: 8 }}>
            <View style={{ fontSize: 13, fontWeight: 500, marginBottom: 6, color: '#333' }}><Text>分类</Text></View>
            <View style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <Text
                onClick={() => setCategoryId(0)}
                style={{ padding: '4px 12px', borderRadius: 16, fontSize: 12, background: categoryId === 0 ? '#fff0f5' : '#fff', color: categoryId === 0 ? '#ff4d8f' : '#666', border: categoryId === 0 ? '1px solid #ff4d8f' : '1px solid #e0e0e0' }}
              >
                全部
              </Text>
              {categories.map((c) => (
                <Text
                  key={c.id}
                  onClick={() => setCategoryId(c.id)}
                  style={{ padding: '4px 12px', borderRadius: 16, fontSize: 12, background: categoryId === c.id ? '#fff0f5' : '#fff', color: categoryId === c.id ? '#ff4d8f' : '#666', border: categoryId === c.id ? '1px solid #ff4d8f' : '1px solid #e0e0e0' }}
                >
                  {c.name}
                </Text>
              ))}
            </View>
          </View>
          <View style={{ marginBottom: 8 }}>
            <View style={{ fontSize: 13, fontWeight: 500, marginBottom: 6, color: '#333' }}><Text>价格区间</Text></View>
            <View style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {PRICE_RANGES.map((r, i) => (
                <Text
                  key={i}
                  onClick={() => setPriceRange(i)}
                  style={{ padding: '4px 12px', borderRadius: 16, fontSize: 12, background: priceRange === i ? '#fff0f5' : '#fff', color: priceRange === i ? '#ff4d8f' : '#666', border: priceRange === i ? '1px solid #ff4d8f' : '1px solid #e0e0e0' }}
                >
                  {r.label}
                </Text>
              ))}
            </View>
          </View>
          <View style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button className="btn btn-outline btn-small" onClick={() => { setCategoryId(0); setSort(''); setPriceRange(0); }}>重置</Button>
            <Button className="btn btn-primary btn-small" onClick={() => setShowFilter(false)}>确定</Button>
          </View>
        </View>
      )}

      {/* 排序栏 */}
      <View style={{ display: 'flex', padding: '8px 12px', borderBottom: '1px solid #f0f0f0', background: '#fff' }}>
        {SORT_OPTIONS.map((opt) => (
          <Text
            key={opt.value}
            onClick={() => setSort(opt.value)}
            style={{ flex: 1, textAlign: 'center', fontSize: 13, color: sort === opt.value ? '#ff4d8f' : '#666', fontWeight: sort === opt.value ? 600 : 400 }}
          >
            {opt.label}
          </Text>
        ))}
      </View>

      {/* 商品网格 */}
      {products.length === 0 && !loading ? (
        <View className="empty">
          <View className="icon"><Text>📦</Text></View>
          <Text>暂无商品</Text>
        </View>
      ) : (
        <View className="product-grid" style={{ marginTop: 8 }}>
          {products.map((p) => (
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
      )}

      {/* 加载更多 */}
      {loading && (
        <View style={{ textAlign: 'center', padding: '16px', color: '#999', fontSize: 13 }}><Text>加载中...</Text></View>
      )}
      {!loading && hasMore && products.length > 0 && (
        <View style={{ textAlign: 'center', padding: '16px' }}>
          <Button className="btn btn-outline btn-small" onClick={handleLoadMore}>加载更多</Button>
        </View>
      )}
      {!loading && !hasMore && products.length > 0 && (
        <View style={{ textAlign: 'center', padding: '16px', color: '#ccc', fontSize: 12 }}><Text>没有更多了</Text></View>
      )}
    </View>
  );
}
