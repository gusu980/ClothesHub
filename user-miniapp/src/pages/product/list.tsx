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
    <div>
      {/* 顶部导航 */}
      <div style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #f0f0f0' }}>
        <button className="btn btn-outline btn-small" onClick={() => navigate(-1)}>←</button>
        <span style={{ flex: 1, fontSize: 16, fontWeight: 600 }}>商品列表</span>
        <span style={{ fontSize: 13, color: '#999' }} onClick={() => setShowFilter(!showFilter)}>🔧 筛选</span>
      </div>

      {/* 筛选面板 */}
      {showFilter && (
        <div style={{ padding: '12px', background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ marginBottom: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 6, color: '#333' }}>分类</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <span
                onClick={() => setCategoryId(0)}
                style={{ padding: '4px 12px', borderRadius: 16, fontSize: 12, cursor: 'pointer', background: categoryId === 0 ? '#fff0f5' : '#fff', color: categoryId === 0 ? '#ff4d8f' : '#666', border: categoryId === 0 ? '1px solid #ff4d8f' : '1px solid #e0e0e0' }}
              >
                全部
              </span>
              {categories.map((c) => (
                <span
                  key={c.id}
                  onClick={() => setCategoryId(c.id)}
                  style={{ padding: '4px 12px', borderRadius: 16, fontSize: 12, cursor: 'pointer', background: categoryId === c.id ? '#fff0f5' : '#fff', color: categoryId === c.id ? '#ff4d8f' : '#666', border: categoryId === c.id ? '1px solid #ff4d8f' : '1px solid #e0e0e0' }}
                >
                  {c.name}
                </span>
              ))}
            </div>
          </div>
          <div style={{ marginBottom: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 6, color: '#333' }}>价格区间</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {PRICE_RANGES.map((r, i) => (
                <span
                  key={i}
                  onClick={() => setPriceRange(i)}
                  style={{ padding: '4px 12px', borderRadius: 16, fontSize: 12, cursor: 'pointer', background: priceRange === i ? '#fff0f5' : '#fff', color: priceRange === i ? '#ff4d8f' : '#666', border: priceRange === i ? '1px solid #ff4d8f' : '1px solid #e0e0e0' }}
                >
                  {r.label}
                </span>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button className="btn btn-outline btn-small" onClick={() => { setCategoryId(0); setSort(''); setPriceRange(0); }}>重置</button>
            <button className="btn btn-primary btn-small" onClick={() => setShowFilter(false)}>确定</button>
          </div>
        </div>
      )}

      {/* 排序栏 */}
      <div style={{ display: 'flex', padding: '8px 12px', borderBottom: '1px solid #f0f0f0', background: '#fff' }}>
        {SORT_OPTIONS.map((opt) => (
          <span
            key={opt.value}
            onClick={() => setSort(opt.value)}
            style={{ flex: 1, textAlign: 'center', fontSize: 13, color: sort === opt.value ? '#ff4d8f' : '#666', cursor: 'pointer', fontWeight: sort === opt.value ? 600 : 400 }}
          >
            {opt.label}
          </span>
        ))}
      </div>

      {/* 商品网格 */}
      {products.length === 0 && !loading ? (
        <div className="empty">
          <div className="icon">📦</div>
          暂无商品
        </div>
      ) : (
        <div className="product-grid" style={{ marginTop: 8 }}>
          {products.map((p) => (
            <div key={p.id} className="product-card" onClick={() => navigate(`/products/${p.id}`)}>
              <div className="img-placeholder">{p.tryonEnabled ? '✨' : '👗'}</div>
              <div className="info">
                <div className="name">{p.name}</div>
                <div className="price-row">
                  <span className="price">¥{p.price}</span>
                  {p.originalPrice && <span className="original">¥{p.originalPrice}</span>}
                </div>
                <div className="sold">已售{p.soldCount}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 加载更多 */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '16px', color: '#999', fontSize: 13 }}>加载中...</div>
      )}
      {!loading && hasMore && products.length > 0 && (
        <div style={{ textAlign: 'center', padding: '16px' }}>
          <button className="btn btn-outline btn-small" onClick={handleLoadMore}>加载更多</button>
        </div>
      )}
      {!loading && !hasMore && products.length > 0 && (
        <div style={{ textAlign: 'center', padding: '16px', color: '#ccc', fontSize: 12 }}>没有更多了</div>
      )}
    </div>
  );
}
