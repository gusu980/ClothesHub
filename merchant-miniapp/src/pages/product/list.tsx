import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { productService } from '../../services/product.service';
import type { IProduct, ICategory } from '@clotheshub/shared';

export default function ProductListPage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<number | ''>('');
  const [catFilter, setCatFilter] = useState<number>(0);
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [productRes, catRes] = await Promise.all([
        productService.getList({
          keyword: keyword || undefined,
          status: statusFilter !== '' ? statusFilter : undefined,
          categoryId: catFilter || undefined,
          page,
          pageSize: 20,
        }),
        categories.length === 0 ? productService.getCategories() : Promise.resolve(null),
      ]);
      setProducts(productRes.data?.list || []);
      setTotal(productRes.data?.total || 0);
      if (catRes) setCategories(catRes.data || []);
    } catch (err: any) {
      setError(err.message || '加载商品失败');
    } finally {
      setLoading(false);
    }
  }, [keyword, statusFilter, catFilter, page, categories.length]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleStatus = async (id: number, current: number) => {
    try {
      await productService.updateStatus(id, current === 1 ? 0 : 1);
      loadData();
    } catch (err: any) {
      alert(err.message || '操作失败');
    }
  };

  const topCategories = categories.filter(c => !c.parentId || c.parentId === 0);

  return (
    <div>
      <div className="page-header">
        <h2>商品管理</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <p>{total} 个商品</p>
          <button className="btn btn-small btn-primary" onClick={() => navigate('/products/new')}>+ 新建</button>
        </div>
      </div>
      <div className="search-bar">
        <input className="input" placeholder="搜索商品名称/SKU" value={keyword} onChange={e => setKeyword(e.target.value)} />
        <select className="input" style={{ width: 100 }} value={catFilter} onChange={e => setCatFilter(Number(e.target.value))}>
          <option value={0}>全部分类</option>
          {topCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="flex-row" style={{ marginBottom: 12 }}>
        {[{ v: '', l: '全部' }, { v: 1, l: '在售' }, { v: 0, l: '已下架' }].map(s => (
          <span key={s.v} className={`tag ${statusFilter === s.v ? 'tag-blue' : 'tag-gray'}`} style={{ cursor: 'pointer' }} onClick={() => { setStatusFilter(s.v === '' ? '' : Number(s.v)); setPage(1); }}>{s.l}</span>
        ))}
      </div>

      {error && <div className="card" style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>{error}</div>}

      {loading ? <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</div> : (
        <>
          {products.map(p => (
            <div key={p.id} className="card flex-between" onClick={() => navigate(`/products/${p.id}`)}>
              <div style={{ flex: 1 }}>
                <div className="flex-row">
                  <span className="title">{p.name}</span>
                  <span className={`tag ${p.status === 1 ? 'tag-green' : 'tag-gray'}`}>{p.status === 1 ? '在售' : '下架'}</span>
                </div>
                <div className="meta">¥{p.price} · 分类ID:{p.categoryId} · 已售{p.soldCount}</div>
              </div>
              <button className={`btn btn-small ${p.status === 1 ? 'btn-danger' : 'btn-primary'}`} onClick={e => { e.stopPropagation(); toggleStatus(p.id, p.status); }}>{p.status === 1 ? '下架' : '上架'}</button>
            </div>
          ))}
          {products.length === 0 && <div className="empty"><div className="icon">📦</div>暂无商品</div>}
        </>
      )}
    </div>
  );
}
