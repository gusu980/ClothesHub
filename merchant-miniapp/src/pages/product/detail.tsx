import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productService } from '../../services/product.service';
import type { IProduct } from '@clotheshub/shared';

export default function ProductDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<IProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) loadProduct(Number(id));
  }, [id]);

  const loadProduct = async (productId: number) => {
    setLoading(true);
    setError('');
    try {
      const res = await productService.getDetail(productId);
      setProduct(res.data);
    } catch (err: any) {
      setError(err.message || '加载商品失败');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</div>;
  }

  if (error || !product) {
    return (
      <div className="empty">
        <div className="icon">🔍</div>{error || '商品不存在'}
        <button className="btn btn-default" style={{ marginTop: 12 }} onClick={() => navigate('/products')}>返回</button>
      </div>
    );
  }

  const p = product;

  return (
    <div>
      <div className="page-header flex-between">
        <div><button className="btn btn-small btn-default" onClick={() => navigate('/products')}>← 返回</button></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-small btn-primary" onClick={() => navigate(`/products/${p.id}/edit`)}>编辑</button>
          <span className={`tag ${p.status === 1 ? 'tag-green' : 'tag-gray'}`}>{p.status === 1 ? '在售' : '已下架'}</span>
        </div>
      </div>
      <div className="card"><h3 style={{ fontSize: 16, marginBottom: 8 }}>{p.name}</h3>
        <div className="flex-row" style={{ marginBottom: 8 }}>
          <span style={{ fontSize: 22, color: '#ff4d4f', fontWeight: 700 }}>¥{p.price}</span>
          {p.originalPrice && <span style={{ fontSize: 13, color: '#999', textDecoration: 'line-through' }}>¥{p.originalPrice}</span>}
        </div>
        <div className="meta">成本价：¥{p.costPrice || '-'} · 分类ID：{p.categoryId} · 已售：{p.soldCount}</div>
        <p style={{ fontSize: 13, color: '#666', marginTop: 8 }}>{p.description || '暂无描述'}</p>
      </div>
      <div className="card"><div className="card-header"><h3>SKU 规格</h3></div>
        {p.skus && p.skus.map(s => (
          <div key={s.id} className="flex-between" style={{ padding: '8px 0', borderBottom: '1px solid #f5f5f5' }}>
            <div><span style={{ fontSize: 13 }}>{s.color} / {s.size}</span></div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 14, fontWeight: 500 }}>¥{s.price}</div>
              <div style={{ fontSize: 11, color: s.stock < 10 ? '#ff4d4f' : '#999' }}>库存 {s.stock}</div>
            </div>
          </div>
        ))}
        {(!p.skus || p.skus.length === 0) && <p style={{ fontSize: 13, color: '#999' }}>暂无SKU</p>}
      </div>
      <div className="card"><div className="card-header"><h3>试衣设置</h3></div><p style={{ fontSize: 13, color: p.tryonEnabled ? '#52c41a' : '#999' }}>{p.tryonEnabled ? '✅ 已开启在线试衣' : '❌ 未开启在线试衣'}</p></div>
    </div>
  );
}
