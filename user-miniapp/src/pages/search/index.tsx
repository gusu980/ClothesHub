import { View, Text, Input, Button } from '@tarojs/components';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { productService } from '../../services/product.service';
import type { IProduct } from '@clotheshub/shared';

const HOT_KEYWORDS = ['连衣裙', 'T恤', '牛仔裤', '外套', '童装', '衬衫', '半身裙'];

function getSearchHistory(): string[] {
  try {
    return JSON.parse(localStorage.getItem('search_history') || '[]');
  } catch {
    return [];
  }
}

function addSearchHistory(keyword: string): void {
  const history = getSearchHistory().filter((k) => k !== keyword);
  history.unshift(keyword);
  localStorage.setItem('search_history', JSON.stringify(history.slice(0, 10)));
}

function removeSearchHistory(keyword: string): void {
  const history = getSearchHistory().filter((k) => k !== keyword);
  localStorage.setItem('search_history', JSON.stringify(history));
}

function clearSearchHistory(): void {
  localStorage.setItem('search_history', '[]');
}

export default function SearchPage() {
  const navigate = useNavigate();
  const inputRef = useRef<any>(null);
  const [keyword, setKeyword] = useState('');
  const [history, setHistory] = useState<string[]>(getSearchHistory());
  const [results, setResults] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    inputRef.current?.focus?.();
  }, []);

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
      setResults(res.data.list);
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
    <View>
      {/* 搜索栏 */}
      <View style={{ padding: '10px 12px', display: 'flex', gap: 8, alignItems: 'center', borderBottom: '1px solid #f0f0f0' }}>
        <View style={{ flex: 1, position: 'relative' }}>
          <Input
            ref={inputRef}
            className="input"
            placeholder="搜索商品"
            value={keyword}
            onInput={(e: any) => setKeyword(e.detail.value)}
            onConfirm={() => handleSearch(keyword)}
            style={{ borderRadius: 20, background: '#f0f0f0', border: 'none', paddingRight: 40 }}
          />
          {keyword && (
            <Text
              onClick={() => { setKeyword(''); setSearched(false); setResults([]); }}
              style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: '#999', fontSize: 16 }}
            >
              ✕
            </Text>
          )}
        </View>
        <Button
          onClick={() => handleSearch(keyword)}
          style={{ background: 'linear-gradient(135deg,#ff4d8f,#ff6b9d)', color: '#fff', border: 'none', borderRadius: 20, padding: '8px 16px', fontSize: 14, whiteSpace: 'nowrap' }}
        >
          搜索
        </Button>
      </View>

      {/* 搜索结果 */}
      {searched ? (
        loading ? (
          <View className="empty" style={{ padding: 40 }}>
            <View style={{ fontSize: 24 }}><Text>⏳</Text></View>
            <View style={{ marginTop: 8, color: '#999' }}><Text>搜索中...</Text></View>
          </View>
        ) : results.length === 0 ? (
          <View className="empty">
            <View className="icon"><Text>🔍</Text></View>
            <Text>未找到相关商品</Text>
          </View>
        ) : (
          <View className="product-grid" style={{ marginTop: 8 }}>
            {results.map((p) => (
              <View key={p.id} className="product-card" onClick={() => navigate(`/products/${p.id}`)}>
                <View className="img-placeholder"><Text>{p.tryonEnabled ? '✨' : '👗'}</Text></View>
                <View className="info">
                  <View className="name"><Text>{p.name}</Text></View>
                  <View className="price-row">
                    <Text className="price">¥{p.price}</Text>
                    {p.originalPrice && <Text className="original">¥{p.originalPrice}</Text>}
                  </View>
                  <View className="sold"><Text>已售{p.soldCount}</Text></View>
                </View>
              </View>
            ))}
          </View>
        )
      ) : (
        <>
          {/* 搜索历史 */}
          {history.length > 0 && (
            <View style={{ padding: '12px' }}>
              <View className="flex-between" style={{ marginBottom: 8 }}>
                <Text style={{ fontSize: 14, fontWeight: 600, color: '#333' }}>搜索历史</Text>
                <Text style={{ fontSize: 12, color: '#999' }} onClick={handleClearHistory}>清空</Text>
              </View>
              <View style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {history.map((kw) => (
                  <Text
                    key={kw}
                    onClick={() => handleSearch(kw)}
                    style={{ padding: '4px 12px', background: '#f5f5f5', borderRadius: 16, fontSize: 13, color: '#666', position: 'relative', paddingRight: 28 }}
                  >
                    {kw}
                    <Text
                      onClick={(e: any) => { e.stopPropagation(); handleRemoveHistoryItem(kw); }}
                      style={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)', fontSize: 10, color: '#ccc' }}
                    >
                      ✕
                    </Text>
                  </Text>
                ))}
              </View>
            </View>
          )}

          {/* 热门搜索 */}
          <View style={{ padding: '12px' }}>
            <View style={{ fontSize: 14, fontWeight: 600, color: '#333', marginBottom: 8 }}><Text>🔥 热门搜索</Text></View>
            <View style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {HOT_KEYWORDS.map((kw) => (
                <Text
                  key={kw}
                  onClick={() => handleSearch(kw)}
                  style={{ padding: '6px 14px', background: '#fff0f5', borderRadius: 16, fontSize: 13, color: '#ff4d8f' }}
                >
                  {kw}
                </Text>
              ))}
            </View>
          </View>
        </>
      )}
    </View>
  );
}
