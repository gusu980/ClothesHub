import { View, Text, Button } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productService } from '../../services/product.service';
import { cartService } from '../../services/cart.service';
import { favoriteService } from '../../services/favorite.service';
import { reviewService } from '../../services/review.service';
import type { IProduct, IReview } from '@clotheshub/shared';

export default function ProductDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const productId = Number(id);

  const [product, setProduct] = useState<IProduct | null>(null);
  const [reviews, setReviews] = useState<IReview[]>([]);
  const [selectedSku, setSelectedSku] = useState<{ id: number; color: string; size: string; price: number; stock: number } | null>(null);
  const [qty, setQty] = useState(1);
  const [faved, setFaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await productService.getDetail(productId);
        const p = res.data;
        setProduct(p);
        if (p.skus && p.skus.length > 0) {
          setSelectedSku(p.skus[0]);
        }
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }

      try {
        const reviewRes = await reviewService.getList(productId, { page: 1, pageSize: 10 });
        setReviews(reviewRes.data || []);
      } catch {
        setReviews([]);
      }

      try {
        const checkRes = await favoriteService.check(productId);
        setFaved(checkRes.data);
      } catch {
        setFaved(false);
      }
    };
    fetchData();
  }, [productId]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const handleFav = async () => {
    try {
      if (faved) {
        await favoriteService.remove(productId);
        setFaved(false);
        showToast('已取消收藏');
      } else {
        await favoriteService.add(productId);
        setFaved(true);
        showToast('已收藏');
      }
    } catch {
      showToast('操作失败');
    }
  };

  const handleAddCart = async () => {
    if (!selectedSku) return;
    try {
      await cartService.add({ productId, skuId: selectedSku.id, quantity: qty });
      showToast('已加入购物车');
    } catch {
      showToast('加入购物车失败');
    }
  };

  const handleBuy = async () => {
    if (!selectedSku) return;
    try {
      await cartService.add({ productId, skuId: selectedSku.id, quantity: qty });
      navigate('/cart');
    } catch {
      showToast('操作失败');
    }
  };

  if (loading) {
    return <View className="empty"><View className="icon"><Text>⏳</Text></View><Text>加载中...</Text></View>;
  }

  if (!product) {
    return (
      <View className="empty">
        <View className="icon"><Text>🔍</Text></View>
        <Text>商品不存在</Text>
        <Button className="btn btn-outline btn-small" style={{ marginTop: 12 }} onClick={() => navigate('/home')}>返回</Button>
      </View>
    );
  }

  return (
    <View style={{ paddingBottom: 80 }}>
      <View style={{ padding: '12px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <Button className="btn btn-outline btn-small" onClick={() => navigate(-1)}>←</Button>
        <Text style={{ fontSize: 18, fontWeight: 600, flex: 1 }}>{product.name}</Text>
        <Text onClick={handleFav} style={{ fontSize: 24 }}>{faved ? '❤️' : '🤍'}</Text>
      </View>
      <View style={{ width: '100%', height: 300, background: 'linear-gradient(135deg,#f5f0ff,#fff0f5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60 }}>
        <Text>👗</Text>
      </View>
      <View style={{ padding: 12 }}>
        <View className="flex-row" style={{ alignItems: 'baseline' }}>
          <Text style={{ fontSize: 28, fontWeight: 700, color: '#ff4d8f' }}>¥{product.price}</Text>
          {product.originalPrice && <Text style={{ fontSize: 14, color: '#ccc', textDecoration: 'line-through', marginLeft: 8 }}>¥{product.originalPrice}</Text>}
          <Text className="tag tag-orange" style={{ marginLeft: 8 }}>已售{product.soldCount}</Text>
        </View>
        {product.tryonEnabled === 1 && (
          <View style={{ marginTop: 8 }}>
            <Text className="tryon-tag" onClick={() => navigate(`/tryon?productId=${product.id}`)}>✨ 在线试衣</Text>
          </View>
        )}
      </View>
      <View style={{ padding: '0 12px' }}>
        <Text style={{ fontSize: 15, marginBottom: 8, fontWeight: 700 }}>规格选择</Text>
        <View className="flex-row" style={{ flexWrap: 'wrap', gap: 6 }}>
          {product.skus?.map(s => (
            <Text
              key={s.id}
              onClick={() => setSelectedSku(s)}
              style={{
                padding: '6px 14px', borderRadius: 16, fontSize: 13,
                background: selectedSku?.id === s.id ? '#fff0f5' : '#f5f5f5',
                color: selectedSku?.id === s.id ? '#ff4d8f' : '#666',
                border: selectedSku?.id === s.id ? '1px solid #ff4d8f' : '1px solid transparent',
              }}
            >
              {s.color}/{s.size} ¥{s.price}
            </Text>
          ))}
        </View>
        <View className="flex-row" style={{ marginTop: 12 }}>
          <Text style={{ fontSize: 13 }}>数量</Text>
          <Button className="btn btn-outline btn-small" onClick={() => setQty(Math.max(1, qty - 1))}>-</Button>
          <Text style={{ fontSize: 16, fontWeight: 600 }}>{qty}</Text>
          <Button className="btn btn-outline btn-small" onClick={() => setQty(qty + 1)}>+</Button>
        </View>
      </View>
      <View style={{ padding: 12 }}>
        <Text style={{ fontSize: 15, marginBottom: 8, fontWeight: 700 }}>商品详情</Text>
        <Text style={{ fontSize: 13, color: '#666', lineHeight: 1.8 }}>{product.description}</Text>
      </View>
      {reviews.length > 0 && (
        <View style={{ padding: 12 }}>
          <Text style={{ fontSize: 15, marginBottom: 8, fontWeight: 700 }}>用户评价({reviews.length})</Text>
          {reviews.slice(0, 3).map(r => (
            <View key={r.id} style={{ padding: '8px 0', borderBottom: '1px solid #f5f5f5' }}>
              <View className="flex-row" style={{ marginBottom: 4 }}>
                <Text style={{ fontSize: 13, fontWeight: 500 }}>{r.user?.nickname || '用户'}</Text>
                <Text style={{ fontSize: 12, color: '#fa8c16' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</Text>
              </View>
              <Text style={{ fontSize: 12, color: '#666' }}>{r.content}</Text>
            </View>
          ))}
          <Text style={{ fontSize: 12, color: '#ff4d8f' }} onClick={() => navigate(`/review?productId=${product.id}`)}>查看全部评价 ›</Text>
        </View>
      )}
      <View style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 430, background: '#fff', padding: '10px 12px', display: 'flex', gap: 8, borderTop: '1px solid #eee', zIndex: 50 }}>
        <Button className="btn btn-outline" style={{ flex: 1 }} onClick={handleAddCart}>加入购物车</Button>
        <Button className="btn btn-primary" style={{ flex: 1 }} onClick={handleBuy}>立即购买</Button>
      </View>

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
