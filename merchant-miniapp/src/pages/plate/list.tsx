import { useState, useEffect } from 'react';
import { plateService } from '../../services/plate.service';
import { productService } from '../../services/product.service';
import type { INumberPlate, IProduct } from '@clotheshub/shared';

const plateStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: '可用', color: 'tag-green' },
  1: { label: '已售', color: 'tag-gray' },
  2: { label: '已退', color: 'tag-orange' },
};

export default function PlateListPage() {
  const [plates, setPlates] = useState<INumberPlate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<number | ''>('');
  const [showModal, setShowModal] = useState(false);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [genProductId, setGenProductId] = useState(0);
  const [genSkuId, setGenSkuId] = useState(0);
  const [genQuantity, setGenQuantity] = useState(1);
  const [generating, setGenerating] = useState(false);

  const selectedProduct = products.find(p => p.id === genProductId);

  useEffect(() => {
    loadPlates();
    loadProducts();
  }, []);

  const loadPlates = async () => {
    setLoading(true);
    setError('');
    try {
      const params: any = {};
      if (statusFilter !== '') params.status = statusFilter;
      const res = await plateService.getList(params);
      setPlates(res.data || []);
    } catch (err: any) {
      setError(err.message || '加载号码牌失败');
    } finally {
      setLoading(false);
    }
  };

  const loadProducts = async () => {
    try {
      const res = await productService.getList({ pageSize: 200 });
      setProducts(res.data?.list || []);
    } catch {
      // Silently fail
    }
  };

  useEffect(() => {
    loadPlates();
  }, [statusFilter]);

  const handleGenerate = async () => {
    if (!genProductId || !genSkuId || genQuantity <= 0) {
      setError('请选择商品、SKU和数量');
      return;
    }
    setGenerating(true);
    setError('');
    try {
      await plateService.generate({ productId: genProductId, skuId: genSkuId, quantity: genQuantity });
      setShowModal(false);
      setGenProductId(0);
      setGenSkuId(0);
      setGenQuantity(1);
      loadPlates();
    } catch (err: any) {
      setError(err.message || '生成失败');
    } finally {
      setGenerating(false);
    }
  };

  const handleInvalidate = async (plateId: number) => {
    if (!confirm('确认作废该号码牌？')) return;
    try {
      await plateService.invalidate(plateId);
      loadPlates();
    } catch (err: any) {
      setError(err.message || '操作失败');
    }
  };

  const filteredPlates = plates;

  return (
    <div>
      <div className="page-header">
        <h2>号码牌管理</h2>
        <p>{filteredPlates.length} 个号码牌</p>
      </div>

      <div className="flex-row" style={{ marginBottom: 12 }}>
        {[{ v: '', l: '全部' }, { v: 0, l: '可用' }, { v: 1, l: '已售' }, { v: 2, l: '已退' }].map(s => (
          <span key={s.v} className={`tag ${statusFilter === s.v ? 'tag-blue' : 'tag-gray'}`} style={{ cursor: 'pointer' }} onClick={() => setStatusFilter(s.v as any)}>{s.l}</span>
        ))}
      </div>

      <button className="btn btn-primary" style={{ marginBottom: 12 }} onClick={() => setShowModal(true)}>批量生成号码牌</button>

      {error && <div className="card" style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>{error}</div>}

      {loading ? <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</div> : (
        <>
          {filteredPlates.map(p => {
            const statusInfo = plateStatusMap[p.status] || { label: '未知', color: 'tag-gray' };
            return (
              <div key={p.id} className="card flex-between">
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{p.plateCode}</div>
                  <div style={{ fontSize: 11, color: '#999', marginTop: 2 }}>
                    商品ID: {p.productId} · SKU ID: {p.skuId}
                  </div>
                  {p.product && <div style={{ fontSize: 12, color: '#666', marginTop: 2 }}>{p.product.name}</div>}
                  {p.sku && <div style={{ fontSize: 12, color: '#999' }}>{p.sku.color}/{p.sku.size}</div>}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className={`tag ${statusInfo.color}`}>{statusInfo.label}</span>
                  {p.status === 0 && (
                    <button className="btn btn-small btn-danger" style={{ marginTop: 4, display: 'block' }} onClick={() => handleInvalidate(p.id)}>作废</button>
                  )}
                </div>
              </div>
            );
          })}
          {filteredPlates.length === 0 && <div className="empty"><div className="icon">🏷️</div>暂无号码牌</div>}
        </>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <h3>批量生成号码牌</h3>
            <div className="form-item"><label>选择商品</label>
              <select className="input" value={genProductId} onChange={e => { setGenProductId(Number(e.target.value)); setGenSkuId(0); }}>
                <option value={0}>请选择商品</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="form-item"><label>选择SKU</label>
              <select className="input" value={genSkuId} onChange={e => setGenSkuId(Number(e.target.value))}>
                <option value={0}>请选择SKU</option>
                {selectedProduct?.skus?.map(s => <option key={s.id} value={s.id}>{s.color}/{s.size} - ¥{s.price}</option>)}
              </select>
            </div>
            <div className="form-item"><label>生成数量</label>
              <input className="input" type="number" min={1} max={100} value={genQuantity} onChange={e => setGenQuantity(Number(e.target.value))} placeholder="生成数量" />
            </div>
            {error && <p style={{ color: '#ff4d4f', fontSize: 12, marginBottom: 8 }}>{error}</p>}
            <button className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} onClick={handleGenerate} disabled={generating}>
              {generating ? '生成中...' : '确认生成'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
