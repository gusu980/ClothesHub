import { View, Text, Button, Image } from '@tarojs/components';
import { useState, useEffect, useCallback } from 'react';
import Taro, { useDidShow, useReachBottom, usePullDownRefresh } from '@tarojs/taro';
import { productService } from '../../services/product.service';
import type { IProduct } from '../../types/shared';
import { consumePendingTabQuery } from '../../utils/tabNav'
import ProductImage from '../../components/ProductImage'
import { animalForCategory } from '../../utils/categoryAssets'
import { useShare } from '../../utils/share'
import filterIcon from '../../assets/icons/filter.svg';
import PageHeader from '../../components/PageHeader';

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
  const router = Taro.useRouter();
  const initialCategoryId = Number(router.params.categoryId) || 0;

  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [_total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [sort, setSort] = useState('');
  const [priceRange, setPriceRange] = useState(0);

  /** 分享：带当前筛选条件（分类 id / 排序 / 价格区间） */
  useShare(() => {
    const parts: string[] = [];
    if (categoryId) parts.push(`categoryId=${categoryId}`);
    if (sort) parts.push(`sort=${sort}`);
    if (priceRange) parts.push(`priceRange=${priceRange}`);
    const qs = parts.join('&');
    return {
      title: 'ClothesHub 精选好物',
      path: `/pages/product/list${qs ? '?' + qs : ''}`,
      query: qs,
    };
  });

  // 从首页分类入口（tabBar 跳转，switchTab 无法带参）携带的分类参数在此消费
  useDidShow(() => {
    const pending = consumePendingTabQuery();
    if (pending !== undefined) {
      const m = pending.match(/(?:^|&)categoryId=(\d+)/);
      setCategoryId(m ? Number(m[1]) : 0);
    }
  });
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

  // 触底自动加载下一页（距底部 100px 触发）
  useReachBottom(() => {
    handleLoadMore();
  });

  // 下拉刷新：重置到第一页并停止下拉动画
  usePullDownRefresh(async () => {
    try {
      await fetchProducts(1, true);
    } finally {
      Taro.stopPullDownRefresh();
    }
  });

  return (
    <View className="page">
      <PageHeader
        title="商品列表"
        fallbackUrl="/pages/home/index"
        fallbackIsTab
        extra={
          <View className="ph-btn" onClick={() => setShowFilter(!showFilter)} hoverClass="ph-btn-hover" hoverStayTime={80}>
            <Image src={filterIcon} className="ph-btn-icon" mode="aspectFit" />
          </View>
        }
      />

      {/* Filter panel */}
      {showFilter && (
        <View style={{ padding: 'var(--space-3) var(--space-4)', background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border-subtle)' }}>
          <View style={{ marginBottom: 12 }}>
            <Text style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text)', marginBottom: 8, display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>分类</Text>
            <View style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <Text
                onClick={() => setCategoryId(0)}
                style={{
                  padding: '6px 14px', borderRadius: 8, fontSize: 13,
                  background: categoryId === 0 ? 'var(--color-primary-subtle)' : 'var(--color-bg)',
                  color: categoryId === 0 ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  border: categoryId === 0 ? '1.5px solid var(--color-primary)' : '1.5px solid var(--color-border)',
                  fontWeight: categoryId === 0 ? 600 : 400,
                }}
              >
                全部
              </Text>
              {categories.map((c) => (
                <Text
                  key={c.id}
                  onClick={() => setCategoryId(c.id)}
                  style={{
                    padding: '6px 14px', borderRadius: 8, fontSize: 13,
                    background: categoryId === c.id ? 'var(--color-primary-subtle)' : 'var(--color-bg)',
                    color: categoryId === c.id ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                    border: categoryId === c.id ? '1.5px solid var(--color-primary)' : '1.5px solid var(--color-border)',
                    fontWeight: categoryId === c.id ? 600 : 400,
                  }}
                >
                  {c.name}
                </Text>
              ))}
            </View>
          </View>
          <View style={{ marginBottom: 12 }}>
            <Text style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text)', marginBottom: 8, display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>价格区间</Text>
            <View style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {PRICE_RANGES.map((r, i) => (
                <Text
                  key={i}
                  onClick={() => setPriceRange(i)}
                  style={{
                    padding: '6px 14px', borderRadius: 8, fontSize: 13,
                    background: priceRange === i ? 'var(--color-primary-subtle)' : 'var(--color-bg)',
                    color: priceRange === i ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                    border: priceRange === i ? '1.5px solid var(--color-primary)' : '1.5px solid var(--color-border)',
                    fontWeight: priceRange === i ? 600 : 400,
                  }}
                >
                  {r.label}
                </Text>
              ))}
            </View>
          </View>
          <View className="flex-row" style={{ justifyContent: 'flex-end', gap: 8 }}>
            <Button className="btn btn-sm btn-secondary" onClick={() => { setCategoryId(0); setSort(''); setPriceRange(0); }}>重置</Button>
            <Button className="btn btn-sm btn-primary" onClick={() => setShowFilter(false)}>确定</Button>
          </View>
        </View>
      )}

      {/* Sort bar */}
      <View style={{ display: 'flex', padding: '10px var(--space-4)', borderBottom: '1px solid var(--color-border-subtle)', background: 'var(--color-surface)' }}>
        {SORT_OPTIONS.map((opt) => (
          <Text
            key={opt.value}
            onClick={() => setSort(opt.value)}
            style={{
              flex: 1, textAlign: 'center', fontSize: 13,
              color: sort === opt.value ? 'var(--color-primary)' : 'var(--color-text-muted)',
              fontWeight: sort === opt.value ? 600 : 400,
            }}
          >
            {opt.label}
          </Text>
        ))}
      </View>

      {/* Product grid */}
      {products.length === 0 && !loading ? (
        <View className="empty-state">
          <View className="empty-state-icon">
            <Image className="empty-state-img" src={animalForCategory()} mode="aspectFit" />
          </View>
          <Text className="empty-state-title">暂无商品</Text>
          <Text className="empty-state-desc">换个筛选条件试试</Text>
        </View>
      ) : (
        <View className="product-grid">
          {products.map((p) => (
            <View key={p.id} className="product-card" onClick={() => Taro.navigateTo({ url: '/pages/product/detail?id=' + p.id })}>
              <View className="product-card-img">
                <ProductImage src={p.mainImage} categoryId={p.categoryId} categoryName={p.category?.name} />
              </View>
              <View className="product-card-info">
                <Text className="product-card-name">{p.name}</Text>
                <View className="product-card-price-row">
                  <Text className="product-card-price">¥{p.price}</Text>
                  {p.originalPrice && <Text className="product-card-original">¥{p.originalPrice}</Text>}
                </View>
                <Text className="product-card-sold">已售{p.soldCount}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Load more */}
      {loading && (
        <View style={{ textAlign: 'center', padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <View className="loading-spinner" style={{ width: 16, height: 16 }} />
          <Text style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>加载中...</Text>
        </View>
      )}
      {!loading && hasMore && products.length > 0 && (
        <View style={{ textAlign: 'center', padding: '16px' }}>
          <Button className="btn btn-sm btn-secondary" onClick={handleLoadMore}>加载更多</Button>
        </View>
      )}
      {!loading && !hasMore && products.length > 0 && (
        <View style={{ textAlign: 'center', padding: '16px' }}>
          <Text style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>— 没有更多了 —</Text>
        </View>
      )}
    </View>
  );
}
