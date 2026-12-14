import { View, Text, Input, Image } from '@tarojs/components';
import { useState } from 'react';
import Taro from '@tarojs/taro';
import { productService } from '../../services/product.service';
import type { IProduct } from '../../types/shared';
import { getNavBarPaddingTop } from '../../utils/safeArea';
import './index.scss';
import arrowIcon from '../../assets/icons/arrow-left.svg';
import searchIcon from '../../assets/icons/search.svg';
import clockIcon from '../../assets/icons/clock.svg';
import closeIcon from '../../assets/icons/close.svg';
import fireIcon from '../../assets/icons/fire.svg';
import sparkleIcon from '../../assets/icons/sparkle.svg';
import boxIcon from '../../assets/icons/box.svg';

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
    <View className="page" style={{ background: '#F8F8F8' }}>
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
          background: '#FFFFFF',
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
          <Image src={arrowIcon} style={{ width: '20PX', height: '20PX' }} mode="aspectFit" />
        </View>

        {/* 居中标题 */}
        <View
          style={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: '6PX',
          }}
        >
          <Image
            src={searchIcon}
            style={{ width: '18PX', height: '18PX', opacity: 0.6 }}
            mode="aspectFit"
          />
          <Text
            style={{
              fontSize: '17PX',
              fontWeight: 600,
              color: '#1A1A1A',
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
          background: '#FFFFFF',
          borderBottom: '1PX solid #F0F0F0',
        }}
      >
        <View
          style={{
            height: '38PX',
            borderRadius: '19PX',
            background: '#F2F3F5',
            display: 'flex',
            alignItems: 'center',
            paddingLeft: '16PX',
            paddingRight: '16PX',
            gap: '8PX',
          }}
        >
          <Image
            src={searchIcon}
            style={{ width: '16PX', height: '16PX', opacity: 0.35, flexShrink: 0 }}
            mode="aspectFit"
          />
          <Input
            className="search-input"
            placeholder="搜索商品、品牌、款式..."
            placeholderStyle={{ color: '#BFBFBF', fontSize: '14PX' }}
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
          <View className="empty-state">
            <Image src={clockIcon} className="icon-img" mode="aspectFit" />
            <Text>搜索中...</Text>
          </View>
        ) : results.length === 0 ? (
          <View className="empty-state">
            <Image src={searchIcon} className="icon-img" mode="aspectFit" />
            <Text>未找到相关商品</Text>
          </View>
        ) : (
          <View className="product-grid" style={{ padding: 'var(--space-4)' }}>
            {results.map((p) => (
              <View key={p.id} className="product-card" onClick={() => Taro.navigateTo({ url: '/pages/product/detail?id=' + p.id })}>
                <View className="product-card-img">
                  {p.tryonEnabled
                    ? <Image src={sparkleIcon} className="icon-img" mode="aspectFit" />
                    : <Image src={boxIcon} className="icon-img" mode="aspectFit" />
                  }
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
            <View style={{ marginTop: '16PX', padding: '0 var(--space-4)' }}>
              <View className="section-header">
                <View className="section-title">
                  <Image src={clockIcon} style={{ width: '16PX', height: '16PX' }} mode="aspectFit" />
                  <Text>搜索历史</Text>
                </View>
                <Text className="section-action" onClick={handleClearHistory}>清空</Text>
              </View>

              <View className="tag-list">
                {history.map((kw) => (
                  <View key={kw} className="history-tag" onClick={() => handleSearch(kw)}>
                    <Text className="tag-text">{kw}</Text>
                    <View
                      className="tag-close"
                      onClick={(e: any) => { e.stopPropagation(); handleRemoveHistoryItem(kw); }}
                    >
                      <Image src={closeIcon} style={{ width: '12PX', height: '12PX' }} mode="aspectFit" />
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* 热门搜索 */}
          <View style={{ marginTop: '24PX', padding: '0 var(--space-4)' }}>
            <View className="section-header">
              <View className="section-title">
                <Image src={fireIcon} style={{ width: '16PX', height: '16PX' }} mode="aspectFit" />
                <Text>热门搜索</Text>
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
