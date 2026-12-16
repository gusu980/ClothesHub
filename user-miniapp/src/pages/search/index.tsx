import { View, Text, Input, Image } from '@tarojs/components';
import { useState } from 'react';
import Taro from '@tarojs/taro';
import { productService } from '../../services/product.service';
import type { IProduct } from '../../types/shared';
import ProductImage from '../../components/ProductImage';
import { getNavBarPaddingTop } from '../../utils/safeArea';
import './index.scss';
import arrowIcon from '../../assets/icons/arrow-left.svg';
import searchIcon from '../../assets/icons/search.svg';
import closeIcon from '../../assets/icons/close.svg';
import fireIcon from '../../assets/icons/fire.svg';

const HOT_KEYWORDS = ['连衣裙', 'T恤', '牛仔裤', '外套', '童装', '衬衫', '半身裙'];

function getSearchHistory(): string[] {
  try {
    return JSON.parse(Taro.getStorageSync('search_history') || '[]');
  } catch {
    return [];
  }
}

function addSearchHistory(keyword: string): void {
  const history = getSearchHistory().filter((k) => k !== keyword);
  history.unshift(keyword);
  Taro.setStorageSync('search_history', JSON.stringify(history.slice(0, 10)));
}

function removeSearchHistory(keyword: string): void {
  const history = getSearchHistory().filter((k) => k !== keyword);
  Taro.setStorageSync('search_history', JSON.stringify(history));
}

function clearSearchHistory(): void {
  Taro.setStorageSync('search_history', '[]');
}

export default function SearchPage() {
  const [keyword, setKeyword] = useState('');
  const [history, setHistory] = useState<string[]>(getSearchHistory());
  const [results, setResults] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  // 导航栏参数
  const navPT = getNavBarPaddingTop(44);

  const handleSearch = async (kw: string) => {
    const trimmed = kw.trim();
    if (!trimmed) return;
    setKeyword(trimmed);
    addSearchHistory(trimmed);
    setHistory(getSearchHistory());
    setLoading(true);
    setSearched(true);
    try {
      const res = await productService.search({ keyword: trimmed, page: 1, pageSize: 20 });
      setResults(res.data?.list || []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = () => {
    clearSearchHistory();
    setHistory([]);
  };

  const handleRemoveHistoryItem = (kw: string) => {
    removeSearchHistory(kw);
    setHistory(getSearchHistory());
  };

  return (
    <View className="page">
      {/* ===== 第1行：导航栏（返回 + 居中标题 + 胶囊区留白） ===== */}
      <View
        className="search-nav-row"
        style={{
          paddingTop: navPT,
          paddingLeft: '12PX',
          paddingRight: '100PX',
          height: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--color-surface)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        {/* 返回按钮 */}
        <View
          onClick={() => Taro.navigateBack()}
          style={{
            width: '40PX',
            height: '44PX',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Image src={arrowIcon} style={{ width: 20, height: 20 }} mode="aspectFit" />
        </View>

        {/* 居中标题 */}
        <View
          style={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Image
            src={searchIcon}
            style={{ width: 18, height: 18, opacity: 0.6 }}
            mode="aspectFit"
          />
          <Text
            style={{
              fontSize: 17,
              fontWeight: 600,
              color: 'var(--color-text)',
              letterSpacing: '1PX',
            }}
          >
            搜索
          </Text>
        </View>
      </View>

      {/* ===== 第2行：全宽搜索输入框 ===== */}
      <View
        style={{
          padding: '10PX 16PX 14PX',
          background: 'var(--color-surface)',
          borderBottom: '1PX solid var(--color-border-subtle)',
        }}
      >
        <View
          style={{
            height: 38,
            borderRadius: 19,
            background: 'var(--color-bg)',
            display: 'flex',
            alignItems: 'center',
            paddingLeft: 16,
            paddingRight: 16,
            gap: 8,
          }}
        >
          <Image
            src={searchIcon}
            style={{ width: 16, height: 16, opacity: 0.35, flexShrink: 0 }}
            mode="aspectFit"
          />
          <Input
            className="search-input"
            placeholder="搜索商品、品牌、款式..."
            placeholderStyle={{ color: 'var(--color-text-muted)', fontSize: '14PX' }}
            value={keyword}
            onInput={(e: any) => setKeyword(e.detail.value)}
            onConfirm={() => handleSearch(keyword)}
            focus
            confirmType="search"
            style={{ flex: 1, fontSize: '14PX', lineHeight: '22PX', height: '38PX' }}
          />
        </View>
      </View>

      {/* ===== 内容区 ===== */}
      {searched ? (
        /* 搜索结果 */
        loading ? (
          <View className="loading-state">
            <View className="loading-spinner" />
            <Text className="loading-text">搜索中...</Text>
          </View>
        ) : results.length === 0 ? (
          <View className="empty-state">
            <View className="empty-state-icon"><Image src={searchIcon} className="empty-state-img" mode="aspectFit" /></View>
            <Text className="empty-state-title">未找到相关商品</Text>
            <Text className="empty-state-desc">换个关键词试试吧</Text>
          </View>
        ) : (
          <View className="product-grid" style={{ padding: 'var(--space-4)' }}>
            {results.map((p) => (
              <View key={p.id} className="product-card" onClick={() => Taro.navigateTo({ url: '/pages/product/detail?id=' + p.id })}>
                <View className="product-card-img">
                  <ProductImage src={p.mainImage} categoryId={p.categoryId} categoryName={p.category?.name} />
                  {p.soldCount > 200 && <View className="product-card-badge"><Text>热销</Text></View>}
                </View>
                <View className="product-card-info">
                  <Text className="product-card-name">{p.name}</Text>
                  <View className="product-card-price-row">
                    <Text className="product-card-price">¥{p.price}</Text>
                    {p.originalPrice && <Text className="product-card-original">¥{p.originalPrice}</Text>}
                  </View>
                  <Text className="product-card-sold">已售{p.soldCount}</Text>
                </View>
              </View>
            ))}
          </View>
        )
      ) : (
        /* 默认状态：搜索历史 + 热门搜索 */
        <>
          {/* 搜索历史 */}
          {history.length > 0 && (
            <View style={{ marginTop: 16, padding: '0 var(--space-4)' }}>
              <View className="section-header">
                <View className="flex-row gap-2">
                  <Image src={searchIcon} style={{ width: 16, height: 16 }} mode="aspectFit" />
                  <Text className="section-title">搜索历史</Text>
                </View>
                <Text className="section-more" onClick={handleClearHistory}>清空</Text>
              </View>

              <View className="tag-list">
                {history.map((kw) => (
                  <View key={kw} className="history-tag" onClick={() => handleSearch(kw)}>
                    <Text className="tag-text">{kw}</Text>
                    <View
                      className="tag-close"
                      onClick={(e: any) => { e.stopPropagation(); handleRemoveHistoryItem(kw); }}
                    >
                      <Image src={closeIcon} style={{ width: 12, height: 12 }} mode="aspectFit" />
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* 热门搜索 */}
          <View style={{ marginTop: 24, padding: '0 var(--space-4)' }}>
            <View className="section-header">
              <View className="flex-row gap-2">
                <Image src={fireIcon} style={{ width: 16, height: 16 }} mode="aspectFit" />
                <Text className="section-title">热门搜索</Text>
              </View>
            </View>

            <View className="tag-list">
              {HOT_KEYWORDS.map((kw) => (
                <View key={kw} className="hot-tag" onClick={() => handleSearch(kw)}>
                  <Text className="tag-text hot-text">{kw}</Text>
                </View>
              ))}
            </View>
          </View>
        </>
      )}
    </View>
  );
}