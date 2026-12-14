import { View, Text, Button, Image, Swiper, SwiperItem } from '@tarojs/components';
import { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { productService } from '../../services/product.service';
import { cartService } from '../../services/cart.service';
import { favoriteService } from '../../services/favorite.service';
import { reviewService } from '../../services/review.service';
import { recordBrowse } from '../../utils/browseHistory';
import { resolveImageList, resolveImageUrl } from '../../utils/image';
import { useShare } from '../../utils/share';
import type { IProduct, IReview } from '../../types/shared';
import searchIcon from '../../assets/icons/search.svg';
import heartIcon from '../../assets/icons/heart.svg';
import heartOutlineIcon from '../../assets/icons/heart-outline.svg';
import boxIcon from '../../assets/icons/box.svg';
import sparkleIcon from '../../assets/icons/sparkle.svg';
import starIcon from '../../assets/icons/star.svg';
import starOutlineIcon from '../../assets/icons/star-outline.svg';
import PageHeader from '../../components/PageHeader';

export default function ProductDetailPage() {
  const router = Taro.useRouter();
  const id = router.params.id;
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
        // 记录浏览足迹（本机存储，不上传服务端）
        recordBrowse({
          productId: p.id,
          name: p.name,
          image: (p as any).mainImage,
          price: p.price,
        });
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
        // 兼容两种返回：data 直接为 boolean，或 data 为 { isFavorited: boolean }
        const checkRes = await favoriteService.check(productId);
        const raw = checkRes.data as unknown;
        setFaved(typeof raw === 'boolean' ? raw : !!(raw as any)?.isFavorited);
      } catch (err) {
        console.error('[product] 收藏状态查询失败', err);
        setFaved(false);
      }
    };
    fetchData();
  }, [productId]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  /** 商品图列表：images 数组 + 主图兜底（相对路径自动拼主机） */
  const galleryImages = product
    ? (() => {
        const list = resolveImageList(product.images);
        const main = resolveImageUrl(product.mainImage);
        if (main && !list.includes(main)) list.unshift(main);
        return list;
      })()
    : [];

  const [galleryIndex, setGalleryIndex] = useState(0);

  /** 分享：转发给好友 + 分享到朋友圈（朋友圈打开当前页并带 id） */
  useShare(() => ({
    title: product ? `${product.name} ¥${product.price}` : 'ClothesHub 服装电商',
    path: `/pages/product/detail?id=${productId}`,
    query: `id=${productId}`,
    imageUrl: galleryImages[0],
  }));

  /** 点击图集放大预览 */
  const previewGallery = (urls: string[], current = 0) => {
    if (!urls.length) return;
    Taro.previewImage({
      current: urls[current],
      urls,
      fail: () => {
        // 某些环境不支持预览时静默忽略
      },
    });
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
      Taro.switchTab({ url: '/pages/cart/index' });
    } catch {
      showToast('操作失败');
    }
  };

  if (loading) {
    return (
      <View className="page">
        <View className="loading-state">
          <View className="loading-spinner" />
          <Text className="loading-text">加载中...</Text>
        </View>
      </View>
    );
  }

  if (!product) {
    return (
      <View className="page">
        <View className="empty-state">
          <View className="empty-state-icon"><Image src={searchIcon} className="empty-state-img" mode="aspectFit" /></View>
          <Text className="empty-state-title">商品不存在</Text>
          <Button className="btn btn-outline btn-sm" style={{ marginTop: 16 }} onClick={() => Taro.switchTab({ url: '/pages/home/index' })}>
            返回首页
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View className="page" style={{ paddingBottom: 80 }}>
      <PageHeader
        title={product.name}
        fallbackUrl="/pages/home/index"
        fallbackIsTab
        extra={
          <View className="ph-btn" onClick={handleFav} hoverClass="ph-btn-hover" hoverStayTime={80}>
            <Image src={faved ? heartIcon : heartOutlineIcon} className="ph-btn-icon" mode="aspectFit" />
          </View>
        }
      />

      {/* 商品图轮播（点击放大预览） */}
      <View className="gallery">
        {galleryImages.length > 0 ? (
          <Swiper
            className="gallery-swiper"
            indicatorDots={galleryImages.length > 1}
            indicatorActiveColor="#FF5470"
            indicatorColor="#C9BBA8"
            circular
            onChange={(e) => setGalleryIndex(e.detail.current)}
            onClick={() => previewGallery(galleryImages, galleryIndex)}
          >
            {galleryImages.map((url, i) => (
              <SwiperItem key={url + i} className="gallery-item">
                <Image src={url} className="gallery-img" mode="aspectFill" />
              </SwiperItem>
            ))}
          </Swiper>
        ) : (
          <View className="gallery-empty">
            <Image src={boxIcon} style={{ width: 80, height: 80 }} mode="aspectFit" />
          </View>
        )}
      </View>

      {/* Price section */}
      <View className="card" style={{ margin: 'var(--space-3) var(--space-4)', padding: 'var(--space-4)' }}>
        <View className="flex-between" style={{ alignItems: 'baseline' }}>
          <View className="flex-row" style={{ alignItems: 'baseline', gap: 8 }}>
            <Text style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-primary)' }}>¥{product.price}</Text>
            {product.originalPrice && (
              <Text style={{ fontSize: 14, color: 'var(--color-text-muted)', textDecoration: 'line-through' }}>¥{product.originalPrice}</Text>
            )}
          </View>
          <Text className="tag tag-outline">已售{product.soldCount}</Text>
        </View>

        {product.tryonEnabled === 1 && (
          <View style={{ marginTop: 12 }}>
            <Text
              className="tag tag-accent"
              style={{ cursor: 'pointer' }}
              onClick={() => Taro.navigateTo({ url: '/pages/tryon/entry?productId=' + product.id })}
            >
              <Image src={sparkleIcon} className="icon-inline" mode="aspectFit" /> 在线试衣
            </Text>
          </View>
        )}
      </View>

      {/* SKU selection */}
      <View className="card" style={{ margin: '0 var(--space-4) var(--space-3)', padding: 'var(--space-4)' }}>
        <Text style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)', marginBottom: 12, display: 'block' }}>规格选择</Text>
        <View style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {product.skus?.map(s => (
            <Text
              key={s.id}
              onClick={() => setSelectedSku(s)}
              style={{
                padding: '8px 16px',
                borderRadius: 8,
                fontSize: 13,
                background: selectedSku?.id === s.id ? 'var(--color-primary-subtle)' : 'var(--color-bg)',
                color: selectedSku?.id === s.id ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                border: selectedSku?.id === s.id ? '1.5px solid var(--color-primary)' : '1.5px solid var(--color-border)',
                fontWeight: selectedSku?.id === s.id ? 600 : 400,
              }}
            >
              {s.color}/{s.size} ¥{s.price}
            </Text>
          ))}
        </View>

        {/* Quantity */}
        <View className="flex-between" style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--color-border-subtle)' }}>
          <Text style={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>数量</Text>
          <View className="flex-row" style={{ gap: 12 }}>
            <Button className="btn btn-sm btn-secondary" onClick={() => setQty(Math.max(1, qty - 1))}>-</Button>
            <Text style={{ fontSize: 16, fontWeight: 600, minWidth: 24, textAlign: 'center' }}>{qty}</Text>
            <Button className="btn btn-sm btn-secondary" onClick={() => setQty(qty + 1)}>+</Button>
          </View>
        </View>
      </View>

      {/* Description */}
      <View className="card" style={{ margin: '0 var(--space-4) var(--space-3)', padding: 'var(--space-4)' }}>
        <Text style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)', marginBottom: 12, display: 'block' }}>商品详情</Text>
        <Text style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.8 }}>{product.description}</Text>
      </View>

      {/* Reviews */}
      {reviews.length > 0 && (
        <View className="card" style={{ margin: '0 var(--space-4) var(--space-3)', padding: 'var(--space-4)' }}>
          <View className="flex-between" style={{ marginBottom: 12 }}>
            <Text style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)' }}>用户评价({reviews.length})</Text>
            <Text
              style={{ fontSize: 12, color: 'var(--color-primary)' }}
              onClick={() => Taro.navigateTo({ url: '/pages/review/index?productId=' + product.id })}
            >
              查看全部 ›
            </Text>
          </View>
          {reviews.slice(0, 3).map(r => (
            <View key={r.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--color-border-subtle)' }}>
              <View className="flex-between" style={{ marginBottom: 4 }}>
                <Text style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text)' }}>{r.user?.nickname || '用户'}</Text>
                <View className="rating">
                  {[...Array(5)].map((_, i) => (
                    <Image key={i} src={i < r.rating ? starIcon : starOutlineIcon} className="rating-star" mode="aspectFit" />
                  ))}
                </View>
              </View>
              <Text style={{ fontSize: 12, color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{r.content}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Bottom action bar */}
      <View style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        background: 'var(--color-surface)',
        padding: '12px 16px',
        paddingBottom: 'calc(12px + env(safe-area-inset-bottom))',
        display: 'flex', gap: 12,
        borderTop: '1px solid var(--color-border-subtle)',
        zIndex: 50,
      }}>
        <Button className="btn btn-outline btn-block" onClick={handleAddCart}>加入购物车</Button>
        <Button className="btn btn-primary btn-block" onClick={handleBuy}>立即购买</Button>
      </View>

      {/* Toast */}
      {toast && (
        <View className="toast-mask">
          <View className="toast-content">
            <Text>{toast}</Text>
          </View>
        </View>
      )}
    </View>
  );
}
