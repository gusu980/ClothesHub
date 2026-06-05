import { View, Text, Button, Textarea } from '@tarojs/components';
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
      const reviewRes = await reviewService.getList(productId, { page: 1, pageSize: 50 });
      setReviews(reviewRes.data || []);
    } catch {
      showToast('评价失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <View className="empty"><View className="icon"><Text>⏳</Text></View><Text>加载中...</Text></View>;
  }

  return (
    <View>
      <View className="page-header">
        <Button className="btn btn-outline btn-small" onClick={() => navigate(-1)}>← 返回</Button>
        <Text style={{ marginTop: 8, fontSize: 18, color: '#333', fontWeight: 700 }}>商品评价 - {product?.name || '未知商品'}</Text>
      </View>
      <View style={{ padding: '0 12px' }}>
        <Button className="btn btn-primary" onClick={() => setShowForm(true)}>✏️ 写评价</Button>
      </View>
      {showForm && (
        <View className="card">
          <View style={{ marginBottom: 12 }}>
            <Text style={{ fontSize: 13 }}>评分：</Text>
            {[1, 2, 3, 4, 5].map(s => (
              <Text key={s} onClick={() => setRating(s)} style={{ fontSize: 24, color: s <= rating ? '#fa8c16' : '#ddd' }}>
                {s <= rating ? '★' : '☆'}
              </Text>
            ))}
          </View>
          <Textarea className="input" placeholder="分享你的使用体验..." value={content} onInput={(e: any) => setContent(e.detail.value)} style={{ height: 80 }} />
          <View className="flex-row" style={{ marginTop: 8, justifyContent: 'flex-end' }}>
            <Button className="btn btn-outline btn-small" onClick={() => setShowForm(false)}>取消</Button>
            <Button className="btn btn-primary btn-small" onClick={handleSubmit} disabled={submitting}>
              {submitting ? '发布中...' : '发布'}
            </Button>
          </View>
        </View>
      )}
      {reviews.length === 0 ? (
        <View className="empty" style={{ padding: 20 }}>
          <View style={{ fontSize: 32 }}><Text>📝</Text></View>
          <View style={{ marginTop: 8, color: '#999' }}><Text>暂无评价</Text></View>
        </View>
      ) : (
        reviews.map(r => (
          <View key={r.id} className="card">
            <View className="flex-row" style={{ marginBottom: 4 }}>
              <Text style={{ fontSize: 13, fontWeight: 500 }}>{r.user?.nickname || '用户'}</Text>
              <Text style={{ fontSize: 12, color: '#fa8c16' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</Text>
            </View>
            <Text style={{ fontSize: 13, color: '#333' }}>{r.content}</Text>
            <View style={{ fontSize: 11, color: '#999', marginTop: 4 }}><Text>{r.createdAt}</Text></View>
          </View>
        ))
      )}

      {/* Toast */}
      {toast && (
        <View style={{
          position: 'fixed', top: '40%', left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.75)', color: '#fff', padding: '10px 24px',
          borderRadius: 8, fontSize: 14, zIndex: 999, whiteSpace: 'nowrap',
        }}>
          <Text>{toast}</Text>
        </View>
      )}
    </View>
  );
}
