import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { productService } from '../../services/product.service';
import { reviewService } from '../../services/review.service';
import type { IProduct, IReview } from '@clotheshub/shared';

export default function ReviewPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const productId = Number(searchParams.get('productId')) || 0;

  const [product, setProduct] = useState<IProduct | null>(null);
  const [reviews, setReviews] = useState<IReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (productId) {
          const productRes = await productService.getDetail(productId);
          setProduct(productRes.data);
        }
      } catch {
        setProduct(null);
      }
      try {
        if (productId) {
          const reviewRes = await reviewService.getList(productId, { page: 1, pageSize: 50 });
          setReviews(reviewRes.data || []);
        }
      } catch {
        setReviews([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [productId]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const handleSubmit = async () => {
    if (!content.trim()) {
      showToast('请输入评价内容');
      return;
    }
    setSubmitting(true);
    try {
      await reviewService.create({
        productId,
        orderId: 0,
        rating,
        content,
      });
      showToast('评价成功！');
      setContent('');
      setShowForm(false);
      // Refresh reviews
      const reviewRes = await reviewService.getList(productId, { page: 1, pageSize: 50 });
      setReviews(reviewRes.data || []);
    } catch {
      showToast('评价失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="empty"><div className="icon">⏳</div>加载中...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <button className="btn btn-outline btn-small" onClick={() => navigate(-1)}>← 返回</button>
        <h2 style={{ marginTop: 8 }}>商品评价 - {product?.name || '未知商品'}</h2>
      </div>
      <div style={{ padding: '0 12px' }}>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>✏️ 写评价</button>
      </div>
      {showForm && (
        <div className="card">
          <div style={{ marginBottom: 12 }}>
            <span style={{ fontSize: 13 }}>评分：</span>
            {[1, 2, 3, 4, 5].map(s => (
              <span key={s} onClick={() => setRating(s)} style={{ fontSize: 24, cursor: 'pointer', color: s <= rating ? '#fa8c16' : '#ddd' }}>
                {s <= rating ? '★' : '☆'}
              </span>
            ))}
          </div>
          <textarea className="input" rows={4} placeholder="分享你的使用体验..." value={content} onChange={e => setContent(e.target.value)} style={{ height: 80 }} />
          <div className="flex-row" style={{ marginTop: 8, justifyContent: 'flex-end' }}>
            <button className="btn btn-outline btn-small" onClick={() => setShowForm(false)}>取消</button>
            <button className="btn btn-primary btn-small" onClick={handleSubmit} disabled={submitting}>
              {submitting ? '发布中...' : '发布'}
            </button>
          </div>
        </div>
      )}
      {reviews.length === 0 ? (
        <div className="empty" style={{ padding: 20 }}><div style={{ fontSize: 32 }}>📝</div><div style={{ marginTop: 8, color: '#999' }}>暂无评价</div></div>
      ) : (
        reviews.map(r => (
          <div key={r.id} className="card">
            <div className="flex-row" style={{ marginBottom: 4 }}>
              <span style={{ fontSize: 13, fontWeight: 500 }}>{r.user?.nickname || '用户'}</span>
              <span style={{ fontSize: 12, color: '#fa8c16' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
            </div>
            <p style={{ fontSize: 13, color: '#333' }}>{r.content}</p>
            <div style={{ fontSize: 11, color: '#999', marginTop: 4 }}>{r.createdAt}</div>
          </div>
        ))
      )}

      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', top: '40%', left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.75)', color: '#fff', padding: '10px 24px',
          borderRadius: 8, fontSize: 14, zIndex: 999, whiteSpace: 'nowrap',
        }}>
          {toast}
        </div>
      )}
    </div>
  );
}
