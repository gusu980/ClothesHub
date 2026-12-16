import { View, Text, Button, Image, Input } from '@tarojs/components';
import { useState, useEffect, useCallback } from 'react';
import Taro from '@tarojs/taro';
import { tryonService } from '../../services/tryon.service';
import { productService } from '../../services/product.service';
import { showRewardedAd } from '../../utils/ad';
import { pickAndUpload } from '../../utils/upload';
import { resolveImageUrl } from '../../utils/image';
import type { IProduct } from '../../types/shared';
import ProductImage from '../../components/ProductImage';
import searchIcon from '../../assets/icons/search.svg';
import sparkleIcon from '../../assets/icons/sparkle.svg';
import videoIcon from '../../assets/icons/video.svg';
import modelIcon from '../../assets/icons/model.svg';
import cameraIcon from '../../assets/icons/camera.svg';
import wandIcon from '../../assets/icons/wand.svg';
import closeIcon from '../../assets/icons/close.svg';
import PageHeader from '../../components/PageHeader';

/**
 * 在线试衣入口页
 *
 * 两种进入模式：
 *   A. 不带 productId（从"我的-在线试衣"入口进入）→ 显示商品选择网格
 *   B. 带 productId（从商品详情"在线试衣"按钮进入）→ 直接进入试衣流程
 *
 * 内部通过 productId state 切换：选完商品后 setProductId 触发重渲染，无需 navigateTo
 *
 * 数据来源：全部走真实 API（tryonService / product.service），
 * 在线试衣 AI 服务尚未接入三方模型（见 docs/feasibility-ad-tryon.html），
 * generate 会返回 503，此处已做降级提示且不扣额度。
 */

export default function TryonEntryPage() {
  const router = Taro.useRouter();
  const initialProductId = Number(router.params.productId) || 0;

  const [productId, setProductId] = useState<number>(initialProductId);
  const [credits, setCredits] = useState(0);
  const [adRemaining, setAdRemaining] = useState(0);
  const [product, setProduct] = useState<IProduct | null>(null);
  const [step, setStep] = useState(0); // 0:选模特 1:生成中 2:结果
  const [modelType, setModelType] = useState('preset');
  const [modelImage, setModelImage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [resultReady, setResultReady] = useState(false);

  /** 拉取试衣额度 */
  const loadCredits = useCallback(async () => {
    try {
      const res = await tryonService.getCredits();
      setCredits(res.data?.credits ?? 0);
      setAdRemaining(res.data?.adRemaining ?? 0);
    } catch {
      // 未登录时静默处理，页面仍可浏览
    }
  }, []);

  /** 拉取商品详情（仅试衣支持的商品） */
  useEffect(() => {
    if (!productId) {
      setProduct(null);
      return;
    }
    let cancelled = false;
    const fetchProduct = async () => {
      try {
        const res = await productService.getDetail(productId);
        if (!cancelled) setProduct(res.data as IProduct);
      } catch {
        if (!cancelled) setProduct(null);
      }
    };
    fetchProduct();
    return () => {
      cancelled = true;
    };
  }, [productId]);

  useEffect(() => {
    loadCredits();
  }, [loadCredits]);

  /**
   * 看广告领次数
   * 必须真实看完激励视频才发放（服务端另有每日频次上限兜底）
   */
  const handleWatchAd = useCallback(async () => {
    if (adRemaining <= 0) {
      Taro.showToast({ title: '今日领取次数已用完', icon: 'none' });
      return;
    }
    const res = await showRewardedAd();
    if (!res.completed) {
      Taro.showToast({ title: '未看完广告，本次不发放次数', icon: 'none' });
      return;
    }
    try {
      const r = await tryonService.watchAd();
      setCredits(r.data?.credits ?? 0);
      setAdRemaining(r.data?.adRemaining ?? 0);
      Taro.showToast({ title: res.mocked ? '开发模式：已发放1次' : '获得1次试衣机会', icon: 'none' });
    } catch (err: any) {
      Taro.showToast({ title: err?.message || '领取失败', icon: 'none' });
    }
  }, [adRemaining]);

  /**
   * 选择并上传本人照片（在线试衣的模特图）
   * 真实调用 chooseMedia + uploadFile，不再是只切选中态的假交互
   */
  const handlePickModel = useCallback(async () => {
    if (uploading) return;
    setUploading(true);
    try {
      const url = await pickAndUpload();
      setModelImage(url);
      setModelType('upload');
      Taro.showToast({ title: '照片已上传', icon: 'none' });
    } catch (err: any) {
      // 用户取消选择时 chooseMedia 会 reject，无需打扰
      const msg = err?.errMsg || err?.message || '';
      if (!msg.includes('cancel')) {
        Taro.showToast({ title: msg || '上传失败，请重试', icon: 'none' });
      }
    } finally {
      setUploading(false);
    }
  }, [uploading]);

  /* ─── 模式 A：无 productId → 商品选择入口 ─── */
  if (!productId) {
    return (
      <ProductPicker
        credits={credits}
        adRemaining={adRemaining}
        onWatchAd={handleWatchAd}
        onPick={(id) => setProductId(id)}
      />
    );
  }

  /* ─── 模式 B：productId 存在但商品不存在（URL 错误） ─── */
  if (!product) {
    return (
      <View className="page">
        <PageHeader title="在线试衣" icon={sparkleIcon} fallbackUrl="/pages/home/index" fallbackIsTab />
        <View className="empty-state">
          <View className="empty-state-icon"><Image src={searchIcon} className="empty-state-img" mode="aspectFit" /></View>
          <Text className="empty-state-title">商品不存在</Text>
          <Button className="btn btn-outline btn-sm" style={{ marginTop: 16 }} onClick={() => setProductId(0)}>重新选择</Button>
        </View>
      </View>
    );
  }

  /* ─── 模式 C：试衣主流程 ─── */
  const handlePrimary = async () => {
    if (step === 0 && credits > 0) {
      setStep(1);
      // 调用后端试衣接口；未接入三方 AI 时返回 503，此处降级提示且不扣额度
      try {
        const res = await tryonService.generate({
          productId,
          userImage: modelType === 'upload' ? modelImage : undefined,
        });
        if (res?.data) {
          setStep(2);
          setResultReady(true);
        }
      } catch (err: any) {
        setStep(0);
        Taro.showToast({ title: err?.message || '试衣服务暂不可用', icon: 'none' });
        loadCredits();
      }
    }
  };

  return (
    <View className="page">
      <PageHeader title="在线试衣" icon={sparkleIcon} fallbackUrl="/pages/home/index" fallbackIsTab />

      {/* 商品标签（可点返回重选） */}
      <View className="card flex-between" style={{ marginTop: 8 }}>
        <View className="flex-row" style={{ alignItems: 'center', flex: 1 }}>
          <View style={{ width: 48, height: 48, marginRight: 8, background: '#f8f0ff', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Image src={sparkleIcon} style={{ width: 24, height: 24 }} mode="aspectFit" />
          </View>
          <View style={{ flex: 1, overflow: 'hidden' }}>
            <Text style={{ fontSize: 13, fontWeight: 600 }} numberOfLines={1}>{product.name}</Text>
            <Text style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>¥{product.price}</Text>
          </View>
        </View>
        <View className="ph-btn" onClick={() => setProductId(0)} hoverStayTime={80} style={{ padding: '6px 10px' }}>
          <Text style={{ fontSize: 12, color: 'var(--color-primary)' }}>重选</Text>
        </View>
      </View>

      {/* 试衣次数 */}
      <View className="card" style={{ textAlign: 'center', padding: 16 }}>
        <View className="flex-row" style={{ alignItems: 'center', justifyContent: 'center', marginBottom: 4 }}>
          <View style={{ marginRight: 4 }}>
            <Image src={sparkleIcon} style={{ width: 16, height: 16 }} mode="aspectFit" />
          </View>
          <Text style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>剩余试衣次数</Text>
        </View>
        <Text style={{ fontSize: 32, fontWeight: 700, color: 'var(--color-primary)' }}>{credits}</Text>
        {credits === 0 && (
          <Button className="btn btn-primary" style={{ marginTop: 8 }} onClick={handleWatchAd}>
            <Image src={videoIcon} className="icon-inline" mode="aspectFit" />
            {adRemaining > 0 ? '看广告免费解锁1次' : '今日领取次数已用完'}
          </Button>
        )}
      </View>

      {/* Step 1：选模特 */}
      {step === 0 && credits > 0 && (
        <View className="card">
          <Text className="card-section-title">选择模特类型</Text>
          <View className="flex-row">
            <View
              onClick={() => setModelType('preset')}
              style={{ flex: 1, marginRight: 6, padding: 16, textAlign: 'center', borderRadius: 12, background: modelType === 'preset' ? 'var(--color-primary-subtle)' : 'var(--color-bg)', border: modelType === 'preset' ? '2px solid var(--color-primary)' : '2px solid transparent' }}
            >
              <Image src={modelIcon} style={{ width: 48, height: 48 }} mode="aspectFit" />
              <Text style={{ fontSize: 13, marginTop: 6, fontWeight: modelType === 'preset' ? 600 : 400 }}>预设模特</Text>
              <Text style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>多身材多肤色</Text>
            </View>
            <View
              onClick={handlePickModel}
              style={{ flex: 1, marginLeft: 6, padding: 16, textAlign: 'center', borderRadius: 12, background: modelType === 'upload' ? 'var(--color-primary-subtle)' : 'var(--color-bg)', border: modelType === 'upload' ? '2px solid var(--color-primary)' : '2px solid transparent' }}
            >
              {modelImage ? (
                <Image src={resolveImageUrl(modelImage)} style={{ width: 48, height: 48, borderRadius: 8 }} mode="aspectFill" />
              ) : (
                <Image src={cameraIcon} style={{ width: 48, height: 48 }} mode="aspectFit" />
              )}
              <Text style={{ fontSize: 13, marginTop: 6, fontWeight: modelType === 'upload' ? 600 : 400 }}>上传照片</Text>
              <Text style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{modelImage ? '已上传，可重新选择' : '本人上身效果'}</Text>
            </View>
          </View>

          {/* 隐私提示：人像仅用于本次试衣 */}
          {modelType === 'upload' && (
            <Text style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 10, display: 'block', textAlign: 'center' }}>
              照片仅用于本次试衣生成，不作他用
            </Text>
          )}
        </View>
      )}

      {/* Step 2：生成中 */}
      {step === 1 && (
        <View className="card" style={{ textAlign: 'center', padding: 30 }}>
          <Image src={wandIcon} style={{ width: 56, height: 56 }} mode="aspectFit" />
          <Text style={{ fontSize: 14, color: 'var(--color-text-secondary)', marginTop: 12, display: 'block' }}>AI 正在为您生成试衣效果...</Text>
          <Text style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4, display: 'block' }}>通常需要 2-3 秒</Text>
          <View style={{ marginTop: 16, width: '100%', height: 4, background: 'var(--color-border-subtle)', borderRadius: 2, overflow: 'hidden' }}>
            <View style={{ width: '60%', height: '100%', background: 'var(--color-primary)', borderRadius: 2 }} />
          </View>
        </View>
      )}

      {/* Step 3：试衣结果 */}
      {step === 2 && resultReady && (
        <View className="card" style={{ textAlign: 'center' }}>
          <View className="flex-row" style={{ justifyContent: 'center', marginBottom: 12 }}>
            <Image src={sparkleIcon} style={{ width: 18, height: 18 }} mode="aspectFit" />
            <Text className="card-section-title" style={{ marginBottom: 0, marginLeft: 6 }}>试衣效果</Text>
          </View>
          <View style={{ width: '100%', height: 420, background: 'var(--color-bg)', borderRadius: 12, border: '3px solid var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
            <Image src={modelIcon} style={{ width: 120, height: 120 }} mode="aspectFit" />
            <Text style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 8 }}>{product.name} · 模拟效果</Text>
            <Text style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>（实际效果由 AI 生成）</Text>
          </View>
          <View className="flex-row" style={{ marginTop: 12 }}>
            <Button className="btn btn-outline" style={{ flex: 1, marginRight: 6 }} onClick={() => Taro.navigateTo({ url: '/pages/product/detail?id=' + product.id })}>立即购买</Button>
            <Button className="btn btn-primary" style={{ flex: 1, marginLeft: 6 }} onClick={() => Taro.showToast({ title: '分享功能开发中', icon: 'none' })}>分享效果</Button>
          </View>
          <Button className="btn btn-ghost" style={{ marginTop: 4 }} onClick={() => { setStep(0); setResultReady(false); }}>再试一次</Button>
        </View>
      )}

      {/* 主操作按钮 */}
      {step < 2 && (
        <Button
          className="btn btn-primary"
          style={{ width: 'calc(100% - var(--space-8))', margin: '0 var(--space-4)' }}
          disabled={credits <= 0}
          onClick={handlePrimary}
        >
          {step === 0 ? (credits <= 0 ? '次数不足' : '开始试衣（消耗1次）') : '处理中...'}
        </Button>
      )}

      {/* 获取更多次数 */}
      <View className="card">
        <Text className="card-section-title">获取更多试衣次数</Text>
        {[
          { action: '看15秒激励广告', reward: '+1次' },
          { action: '每日首次分享试衣结果', reward: '+1次' },
          { action: '邀请好友注册', reward: '+3次' },
          { action: '购买任意商品后', reward: '+2次' },
        ].map((r, i) => (
          <View key={i} className="flex-between" style={{ padding: '8px 0', borderBottom: i < 3 ? '1px solid var(--color-border-subtle)' : 'none' }}>
            <Text style={{ fontSize: 13 }}>{r.action}</Text>
            <Text className="tag tag-primary">{r.reward}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/* ═══════════════════════════════════════════════════════════════
 *  子组件：商品选择入口（无 productId 时显示）
 *  ═══════════════════════════════════════════════════════════════ */

interface ProductPickerProps {
  credits: number;
  adRemaining: number;
  onWatchAd: () => void;
  onPick: (id: number) => void;
}

function ProductPicker({ credits, adRemaining, onWatchAd, onPick }: ProductPickerProps) {
  const [products, setProducts] = useState<IProduct[]>([]);
  const [keyword, setKeyword] = useState('');

  // 加载商品列表（真实 API，仅展示支持试衣的商品由后端 tryonEnabled 决定）
  useEffect(() => {
    let cancelled = false;
    const fetchProducts = async () => {
      try {
        const res = await productService.getList({ page: 1, pageSize: 20 });
        if (!cancelled) setProducts(res.data?.list || []);
      } catch {
        if (!cancelled) setProducts([]);
      }
    };
    fetchProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  // 本地搜索过滤
  const filtered = keyword
    ? products.filter((p) => p.name.toLowerCase().includes(keyword.toLowerCase()))
    : products;

  return (
    <View className="page">
      <PageHeader title="在线试衣" icon={sparkleIcon} fallbackUrl="/pages/home/index" fallbackIsTab />

      {/* 头部说明卡 */}
      <View className="card" style={{ textAlign: 'center', padding: 20 }}>
        <Image src={sparkleIcon} style={{ width: 56, height: 56 }} mode="aspectFit" />
        <Text style={{ fontSize: 18, fontWeight: 700, marginTop: 8, display: 'block' }}>AI 在线试衣</Text>
        <Text style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 4, display: 'block' }}>
          选择一件心仪的商品，体验 AI 虚拟试穿
        </Text>
        <View className="flex-row" style={{ justifyContent: 'center', alignItems: 'center', marginTop: 12 }}>
          <Text style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginRight: 4 }}>剩余次数：</Text>
          <Text style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-primary)' }}>{credits}</Text>
        </View>
        {credits === 0 && (
          <Button className="btn btn-primary" style={{ marginTop: 12 }} onClick={onWatchAd}>
            <Image src={videoIcon} className="icon-inline" mode="aspectFit" />
            {adRemaining > 0 ? '看广告免费解锁1次' : '今日领取次数已用完'}
          </Button>
        )}
      </View>

      {/* 搜索框 */}
      <View style={{ margin: '0 var(--space-4) var(--space-3)' }}>
        <View className="search-bar-inner">
          <Image src={searchIcon} style={{ width: 16, height: 16 }} mode="aspectFit" />
          <View style={{ flex: 1 }}>
            <Input
              type="text"
              value={keyword}
              placeholder="搜索商品"
              onInput={(e: any) => setKeyword(e.detail.value)}
              style={{
                background: 'transparent',
                fontSize: 14,
                color: 'var(--color-text)',
                width: '100%',
              }}
            />
          </View>
          {keyword && (
            <View onClick={() => setKeyword('')} style={{ padding: 4 }}>
              <Image src={closeIcon} style={{ width: 16, height: 16 }} mode="aspectFit" />
            </View>
          )}
        </View>
      </View>

      {/* 商品网格（flex 2 列，避免 Grid 在小程序的兼容问题） */}
      <View style={{ margin: '0 var(--space-4)' }}>
        <View style={{ display: 'flex', flexWrap: 'wrap', margin: -6 }}>
          {filtered.map((p) => (
            <View
              key={p.id}
              onClick={() => onPick(p.id)}
              style={{
                width: 'calc(50% - 12px)',
                margin: 6,
                background: 'var(--color-surface)',
                border: '2px solid var(--ink)',
                borderRadius: 12,
                overflow: 'hidden',
                boxShadow: '3px 3px 0 var(--ink)',
              }}
            >
              <View
                style={{
                  width: '100%',
                  height: 180,
                  background: 'var(--color-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                }}
              >
                <ProductImage src={p.mainImage} categoryId={p.categoryId} categoryName={p.category?.name} />
                <View style={{ position: 'absolute', top: 8, right: 8, background: 'var(--color-primary)', padding: '2px 8px', borderRadius: 999 }}>
                  <Text style={{ fontSize: 11, color: '#fff', fontWeight: 600 }}>可试穿</Text>
                </View>
              </View>
              <View style={{ padding: 8 }}>
                <Text style={{ fontSize: 13, fontWeight: 500, display: 'block' }} numberOfLines={2}>
                  {p.name}
                </Text>
                <View className="flex-between" style={{ marginTop: 4 }}>
                  <Text style={{ fontSize: 16, color: 'var(--color-primary)', fontWeight: 700 }}>¥{p.price}</Text>
                  <Text style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>已售 {p.soldCount}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {filtered.length === 0 && (
          <View className="empty-state" style={{ padding: 'var(--space-6) 0' }}>
            <Text className="empty-state-title">未找到匹配商品</Text>
            <Text className="empty-state-desc">换个关键词试试吧</Text>
          </View>
        )}
      </View>

      {/* 获取更多次数 */}
      <View className="card">
        <Text className="card-section-title">获取更多试衣次数</Text>
        {[
          { action: '看15秒激励广告', reward: '+1次' },
          { action: '每日首次分享试衣结果', reward: '+1次' },
          { action: '邀请好友注册', reward: '+3次' },
          { action: '购买任意商品后', reward: '+2次' },
        ].map((r, i) => (
          <View key={i} className="flex-between" style={{ padding: '8px 0', borderBottom: i < 3 ? '1px solid var(--color-border-subtle)' : 'none' }}>
            <Text style={{ fontSize: 13 }}>{r.action}</Text>
            <Text className="tag tag-primary">{r.reward}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}