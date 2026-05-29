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
    return <div className="empty"><div className="icon">⏳</div>加载中...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <button className="btn btn-outline btn-small" onClick={() => navigate('/profile')}>← 返回</button>
        <h2 style={{ marginTop: 8 }}>我的收藏</h2>
      </div>
      {favorites.length === 0 ? (
        <div className="empty"><div className="icon">❤️</div>暂无收藏</div>
      ) : (
        favorites.map(f => (
          <div key={f.id} className="card flex-row" onClick={() => navigate(`/products/${f.productId}`)}>
            <div style={{ width: 80, height: 80, background: '#f0f0f0', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}>👗</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>商品 #{f.productId}</div>
              <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>{f.createdAt}</div>
            </div>
            <span style={{ color: '#ccc' }}>›</span>
          </div>
        ))
      )}
    </div>
  );
}
