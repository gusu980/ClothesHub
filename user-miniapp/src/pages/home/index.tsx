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
        // Fallback: load products directly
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
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2>ClothesHub</h2>
          {/* 搜索入口 */}
          <div
            onClick={() => navigate('/search')}
            style={{
              flex: 1, margin: '0 12px', padding: '8px 16px', background: '#f0f0f0',
              borderRadius: 20, fontSize: 13, color: '#999', cursor: 'pointer',
            }}
          >
            🔍 搜索商品
          </div>
        </div>
      </div>

      {loading ? (
        <div className="empty" style={{ padding: 40 }}>
          <div style={{ fontSize: 24 }}>⏳</div>
          <div style={{ marginTop: 8, color: '#999' }}>加载中...</div>
        </div>
      ) : (
        <>
          <div style={{ padding: '0 12px' }}>
            <div className="banner" onClick={() => navigate('/activity')}>
              {banners[0]?.title || '618年中大促'}
            </div>
          </div>

          <div className="section">
            <div className="section-header"><h3>分类导航</h3></div>
            <div className="category-scroll">
              {categories.map(c => (
                <div key={c.id} className="category-item" onClick={() => navigate(`/products?categoryId=${c.id}`)}>
                  <div className="cat-icon">{c.icon}</div>
                  <div className="cat-name">{c.name}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="section">
            <div className="section-header">
              <h3>🔥 热销爆款</h3>
              <span style={{ cursor: 'pointer' }} onClick={() => navigate('/products')}>更多 ›</span>
            </div>
            <div className="product-grid">
              {hotProducts.map(p => (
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
          </div>

          <div className="section">
            <div className="section-header"><h3>🆕 新品上架</h3></div>
            <div className="product-grid">
              {newProducts.map(p => (
                <div key={p.id} className="product-card" onClick={() => navigate(`/products/${p.id}`)}>
                  <div className="img-placeholder">🆕</div>
                  <div className="info">
                    <div className="name">{p.name}</div>
                    <div className="price-row"><span className="price">¥{p.price}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
