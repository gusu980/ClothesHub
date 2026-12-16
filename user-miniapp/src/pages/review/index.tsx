import { View, Text, Button, Textarea, Image } from '@tarojs/components';
import { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { reviewService } from '../../services/review.service';
import type { IReview } from '../../types/shared';
import editIcon from '../../assets/icons/edit.svg';
import noteIcon from '../../assets/icons/note.svg';
import starIcon from '../../assets/icons/star.svg';
import starOutlineIcon from '../../assets/icons/star-outline.svg';
import PageHeader from '../../components/PageHeader';

export default function ReviewPage() {
  const router = Taro.useRouter();
  const productId = Number(router.params.productId) || 0;
  // 评价必须挂在已完成订单上（服务端校验 orderId 属于本人且订单已完成/已发货），
  // 由「订单详情-去评价」入口传入；从商品评价列表进入时无 orderId，只能浏览不能提交
  const orderId = Number(router.params.orderId) || 0;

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
          const reviewRes = await reviewService.getList(productId, { page: 1, pageSize: 50 });
          setReviews(reviewRes.data || []);
        }
      } catch (err) {
        console.error('[review] 评价列表加载失败', err);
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
    if (!productId || !orderId) {
      showToast('缺少订单信息，请从订单详情进入评价');
      return;
    }
    if (!content.trim()) {
      showToast('请输入评价内容');
      return;
    }
    setSubmitting(true);
    try {
      await reviewService.create({
        productId,
        orderId,
        rating,
        content,
      });
      showToast('评价成功！');
      setContent('');
      setShowForm(false);
      const reviewRes = await reviewService.getList(productId, { page: 1, pageSize: 50 });
      setReviews(reviewRes.data || []);
    } catch (err: any) {
      showToast(err?.message || '评价失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View className="page">
        <PageHeader title="商品评价" fallbackUrl="/pages/home/index" fallbackIsTab />
        <View className="loading-state">
          <View className="loading-spinner" />
          <Text className="loading-text">加载中...</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="page">
      <PageHeader title="商品评价" fallbackUrl="/pages/home/index" fallbackIsTab />
      {orderId ? (
        <View style={{ margin: '0 var(--space-4) var(--space-3)' }}>
          <Button className="btn btn-primary" onClick={() => setShowForm(true)}><Image src={editIcon} className="icon-inline" mode="aspectFit" /> 写评价</Button>
        </View>
      ) : (
        <View style={{ margin: '0 var(--space-4) var(--space-3)', fontSize: 12, color: 'var(--color-text-muted)' }}>
          <Text>评价需从「我的订单 → 订单详情 → 去评价」进入</Text>
        </View>
      )}
      {showForm && (
        <View className="card">
          <View style={{ marginBottom: 12 }}>
            <Text style={{ fontSize: 13 }}>评分：</Text>
            <View className="rating rating-lg">
              {[1, 2, 3, 4, 5].map(s => (
                <Image key={s} src={s <= rating ? starIcon : starOutlineIcon} className="rating-star" mode="aspectFit" onClick={() => setRating(s)} />
              ))}
            </View>
          </View>
          <Textarea className="form-input" placeholder="分享你的使用体验..." value={content} onInput={(e: any) => setContent(e.detail.value)} style={{ height: 80 }} />
          <View className="flex-row" style={{ marginTop: 8, justifyContent: 'flex-end' }}>
            <Button className="btn btn-outline btn-sm" onClick={() => setShowForm(false)}>取消</Button>
            <Button className="btn btn-primary btn-sm" onClick={handleSubmit} disabled={submitting}>
              {submitting ? '发布中...' : '发布'}
            </Button>
          </View>
        </View>
      )}
      {reviews.length === 0 ? (
        <View className="empty-state">
          <View className="empty-state-icon"><Image src={noteIcon} className="empty-state-img" mode="aspectFit" /></View>
          <Text className="empty-state-title">暂无评价</Text>
          <Text className="empty-state-desc">收到货后分享你的使用体验吧</Text>
        </View>
      ) : (
        reviews.map(r => (
          <View key={r.id} className="card">
            <View className="flex-row" style={{ marginBottom: 4 }}>
              <Text style={{ fontSize: 13, fontWeight: 500 }}>{r.user?.nickname || '用户'}</Text>
              <View className="rating">
                {[...Array(5)].map((_, i) => (
                  <Image key={i} src={i < r.rating ? starIcon : starOutlineIcon} className="rating-star" mode="aspectFit" />
                ))}
              </View>
            </View>
            <Text style={{ fontSize: 13, color: 'var(--color-text)' }}>{r.content}</Text>
            <View style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}><Text>{r.createdAt}</Text></View>
          </View>
        ))
      )}

      {/* Toast */}
      {toast && (
        <View className="toast-inline">
          <Text>{toast}</Text>
        </View>
      )}
    </View>
  );
}