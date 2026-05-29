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
  const inputRef = useRef<HTMLInputElement>(null);
  const [keyword, setKeyword] = useState('');
  const [history, setHistory] = useState<string[]>(getSearchHistory());
  const [results, setResults] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    inputRef.current?.focus();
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
    <div>
      {/* 搜索栏 */}
      <div style={{ padding: '10px 12px', display: 'flex', gap: 8, alignItems: 'center', borderBottom: '1px solid #f0f0f0' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <input
            ref={inputRef}
            className="input"
            placeholder="搜索商品"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(keyword); }}
            style={{ borderRadius: 20, background: '#f0f0f0', border: 'none', paddingRight: 40 }}
          />
          {keyword && (
            <span
              onClick={() => { setKeyword(''); setSearched(false); setResults([]); }}
              style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: '#999', cursor: 'pointer', fontSize: 16 }}
            >
              ✕
            </span>
          )}
        </div>
        <button
          onClick={() => handleSearch(keyword)}
          style={{ background: 'linear-gradient(135deg,#ff4d8f,#ff6b9d)', color: '#fff', border: 'none', borderRadius: 20, padding: '8px 16px', fontSize: 14, cursor: 'pointer', whiteSpace: 'nowrap' }}
        >
          搜索
        </button>
      </div>

      {/* 搜索结果 */}
      {searched ? (
        loading ? (
          <div className="empty" style={{ padding: 40 }}>
            <div style={{ fontSize: 24 }}>⏳</div>
            <div style={{ marginTop: 8, color: '#999' }}>搜索中...</div>
          </div>
        ) : results.length === 0 ? (
          <div className="empty">
            <div className="icon">🔍</div>
            未找到相关商品
          </div>
        ) : (
          <div className="product-grid" style={{ marginTop: 8 }}>
            {results.map((p) => (
              <div key={p.id} className="product-card" onClick={() => navigate(`/products/${p.id}`)}>
                <div className="img-placeholder">{p.tryonEnabled ? '✨' : '👗'}</div>
                <div className="info">
                  <div className="name">{p.name}</div>
                  <div className="price-row">
                    <span className="price">¥{p.price}</span>
                    {p.originalPrice && <span className="original">¥{p.originalPrice}</span>}
                  </div>
                  <div className="sold">已售{p.soldCount}</div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <>
          {/* 搜索历史 */}
          {history.length > 0 && (
            <div style={{ padding: '12px' }}>
              <div className="flex-between" style={{ marginBottom: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: '#333' }}>搜索历史</span>
                <span style={{ fontSize: 12, color: '#999', cursor: 'pointer' }} onClick={handleClearHistory}>清空</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {history.map((kw) => (
                  <span
                    key={kw}
                    onClick={() => handleSearch(kw)}
                    style={{ padding: '4px 12px', background: '#f5f5f5', borderRadius: 16, fontSize: 13, color: '#666', cursor: 'pointer', position: 'relative', paddingRight: 28 }}
                  >
                    {kw}
                    <span
                      onClick={(e) => { e.stopPropagation(); handleRemoveHistoryItem(kw); }}
                      style={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)', fontSize: 10, color: '#ccc' }}
                    >
                      ✕
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 热门搜索 */}
          <div style={{ padding: '12px' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#333', marginBottom: 8 }}>🔥 热门搜索</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {HOT_KEYWORDS.map((kw) => (
                <span
                  key={kw}
                  onClick={() => handleSearch(kw)}
                  style={{ padding: '6px 14px', background: '#fff0f5', borderRadius: 16, fontSize: 13, color: '#ff4d8f', cursor: 'pointer' }}
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
