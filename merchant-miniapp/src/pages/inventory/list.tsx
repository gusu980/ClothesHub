import { useState, useEffect, useCallback } from 'react';
import { inventoryService } from '../../services/inventory.service';
import { productService } from '../../services/product.service';
import type { IProduct, IStockLog } from '@clotheshub/shared';

export default function InventoryPage() {
  const [tab, setTab] = useState<'stock' | 'log' | 'check'>('stock');
  const [products, setProducts] = useState<IProduct[]>([]);
  const [logs, setLogs] = useState<IStockLog[]>([]);
  const [_logTotal, setLogTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modal, setModal] = useState(false);
  const [invType, setInvType] = useState<'in' | 'out'>('in');
  const [selectedProductId, setSelectedProductId] = useState(0);
  const [selectedSkuId, setSelectedSkuId] = useState(0);
  const [qty, setQty] = useState(0);
  const [remark, setRemark] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedProduct = products.find(p => p.id === selectedProductId);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (tab === 'stock' || tab === 'check') {
        const res = await productService.getList({ pageSize: 200 });
        setProducts(res.data?.list || []);
      }
      if (tab === 'log') {
        const res = await inventoryService.getLogs({ page: 1, pageSize: 50 });
        setLogs(res.data?.list || []);
        setLogTotal(res.data?.total || 0);
      }
    } catch (err: any) {
      setError(err.message || '加载数据失败');
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async () => {
    if (!selectedSkuId || qty <= 0) {
      setError('请选择SKU并输入数量');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      if (invType === 'in') {
        await inventoryService.stockIn({ productId: selectedProductId, skuId: selectedSkuId, quantity: qty, remark: remark || undefined });
      } else {
        await inventoryService.stockOut({ productId: selectedProductId, skuId: selectedSkuId, quantity: qty, remark: remark || undefined });
      }
      setModal(false);
      setSelectedProductId(0);
      setSelectedSkuId(0);
      setQty(0);
      setRemark('');
      loadData();
    } catch (err: any) {
      setError(err.message || '操作失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header"><h2>库存管理</h2></div>
      <div className="flex-row" style={{ marginBottom: 12 }}>
        {[{ k: 'stock', l: '库存列表' }, { k: 'log', l: '流水记录' }, { k: 'check', l: '库存盘点' }].map(t => (
          <span key={t.k} className={`tag ${tab === t.k ? 'tag-blue' : 'tag-gray'}`} style={{ cursor: 'pointer' }} onClick={() => setTab(t.k as any)}>{t.l}</span>
        ))}
      </div>

      {error && !modal && <div className="card" style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>{error}</div>}

      {loading ? <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</div> : (
        <>
          {tab === 'stock' && (
            <>
              <button className="btn btn-primary" style={{ marginBottom: 12 }} onClick={() => setModal(true)}>+ 入库/出库</button>
              {products.map(p => p.skus?.map(s => (
                <div key={s.id} className="flex-between" style={{ padding: '10px 0', borderBottom: '1px solid #f5f5f5' }}>
                  <div><div style={{ fontSize: 13 }}>{p.name}</div><div style={{ fontSize: 11, color: '#999' }}>{s.color}/{s.size}</div></div>
                  <div style={{ textAlign: 'right' }}><div style={{ fontSize: 16, fontWeight: 700, color: s.stock < 10 ? '#ff4d4f' : '#333' }}>{s.stock}</div><div style={{ fontSize: 11, color: '#999' }}>件</div></div>
                </div>
              )))}
              {products.length === 0 && <div className="empty"><div className="icon">📦</div>暂无库存数据</div>}
            </>
          )}

          {tab === 'log' && (
            <>
              {logs.map(l => (
                <div key={l.id} className="flex-between" style={{ padding: '10px 0', borderBottom: '1px solid #f5f5f5' }}>
                  <div>
                    <div style={{ fontSize: 13 }}>{l.remark || l.type}</div>
                    <div style={{ fontSize: 11, color: '#999' }}>类型：{l.type} · 数量：{l.quantity > 0 ? '+' : ''}{l.quantity}</div>
                  </div>
                  <span style={{ fontSize: 11, color: '#999' }}>{l.createdAt ? new Date(l.createdAt).toLocaleDateString() : ''}</span>
                </div>
              ))}
              {logs.length === 0 && <div className="empty"><div className="icon">📋</div>暂无流水记录</div>}
            </>
          )}

          {tab === 'check' && (
            <>
              <p style={{ fontSize: 12, color: '#999', marginBottom: 8 }}>库存盘点功能（需要对接后端盘点接口）</p>
              {products.map(p => p.skus?.map(s => (
                <div key={s.id} className="flex-between" style={{ padding: '10px 0', borderBottom: '1px solid #f5f5f5' }}>
                  <div><div style={{ fontSize: 13 }}>{p.name}</div><div style={{ fontSize: 11, color: '#999' }}>{s.color}/{s.size}</div></div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 12 }}>系统库存：{s.stock}</div>
                  </div>
                </div>
              )))}
              {products.length === 0 && <div className="empty"><div className="icon">📦</div>暂无数据</div>}
            </>
          )}
        </>
      )}

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <h3>{invType === 'in' ? '入库登记' : '出库登记'}</h3>
            <div className="form-item"><label>类型</label>
              <select className="input" value={invType} onChange={e => setInvType(e.target.value as 'in' | 'out')}>
                <option value="in">入库</option><option value="out">出库</option>
              </select>
            </div>
            <div className="form-item"><label>商品</label>
              <select className="input" value={selectedProductId} onChange={e => { setSelectedProductId(Number(e.target.value)); setSelectedSkuId(0); }}>
                <option value={0}>选择商品</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="form-item"><label>SKU</label>
              <select className="input" value={selectedSkuId} onChange={e => setSelectedSkuId(Number(e.target.value))}>
                <option value={0}>选择SKU</option>
                {selectedProduct?.skus?.map(s => <option key={s.id} value={s.id}>{s.color}/{s.size}</option>)}
              </select>
            </div>
            <div className="form-item"><label>数量</label>
              <input className="input" type="number" min={1} value={qty || ''} onChange={e => setQty(Number(e.target.value))} placeholder="请输入数量" />
            </div>
            <div className="form-item"><label>备注</label>
              <input className="input" value={remark} onChange={e => setRemark(e.target.value)} placeholder="备注说明" />
            </div>
            {error && <p style={{ color: '#ff4d4f', fontSize: 12, marginBottom: 8 }}>{error}</p>}
            <button className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} onClick={handleSubmit} disabled={submitting}>
              {submitting ? '提交中...' : '确认'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
