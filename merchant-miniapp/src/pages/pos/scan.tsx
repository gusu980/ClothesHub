import { useState, useEffect, useCallback } from 'react';
import { posService } from '../../services/pos.service';
import type { IPOSScanResult, IPOSOrder } from '@clotheshub/shared';

interface CartItem {
  plateId?: number;
  productId: number;
  skuId: number;
  productName: string;
  skuColor: string;
  skuSize: string;
  price: number;
  quantity: number;
}

export default function PosPage() {
  const [tab, setTab] = useState<'scan' | 'cart' | 'history'>('scan');
  const [scanInput, setScanInput] = useState('');
  const [scanResult, setScanResult] = useState<IPOSScanResult | null>(null);
  const [scanLoading, setScanLoading] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showPayModal, setShowPayModal] = useState(false);
  const [payMethod, setPayMethod] = useState('cash');
  const [discount, setDiscount] = useState(0);
  const [orders, setOrders] = useState<IPOSOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [checkingOut, setCheckingOut] = useState(false);

  const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  const loadOrders = useCallback(async () => {
    if (tab !== 'history') return;
    setLoading(true);
    try {
      const res = await posService.getOrders({ page: 1, pageSize: 50 });
      setOrders(res.data || []);
    } catch (err: any) {
      setError(err.message || '加载订单失败');
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleScan = async () => {
    if (!scanInput.trim()) return;
    setScanLoading(true);
    setError('');
    try {
      const res = await posService.scan({ plateCode: scanInput.trim() });
      setScanResult(res.data);
    } catch (err: any) {
      setScanResult(null);
      setError(err.message || '未找到号码牌');
    } finally {
      setScanLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!scanResult) return;
    const plate = scanResult.plate;
    const product = scanResult.product;
    const existing = cart.find(i => i.plateId === plate.id);
    if (existing) {
      setCart(cart.map(i => i.plateId === plate.id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      const sku = product.skus?.find(s => s.id === plate.skuId);
      setCart([...cart, {
        plateId: plate.id,
        productId: product.id,
        skuId: plate.skuId,
        productName: product.name,
        skuColor: sku?.color || '',
        skuSize: sku?.size || '',
        price: sku?.price || product.price,
        quantity: 1,
      }]);
    }
    setScanResult(null);
    setScanInput('');
  };

  const removeFromCart = (index: number) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setCheckingOut(true);
    setError('');
    try {
      await posService.checkout({
        items: cart.map(c => ({
          plateId: c.plateId,
          productId: c.productId,
          skuId: c.skuId,
          productName: c.productName,
          skuColor: c.skuColor,
          skuSize: c.skuSize,
          price: c.price,
          quantity: c.quantity,
        })),
        payMethod: payMethod as any,
        discountAmount: discount || 0,
      });
      setShowPayModal(false);
      setCart([]);
      setDiscount(0);
      alert('收银成功！');
    } catch (err: any) {
      setError(err.message || '收银失败');
    } finally {
      setCheckingOut(false);
    }
  };

  const handleRefund = async (orderId: number) => {
    if (!confirm('确认退款？')) return;
    try {
      await posService.refund(orderId);
      loadOrders();
    } catch (err: any) {
      alert(err.message || '退款失败');
    }
  };

  return (
    <div>
      <div className="page-header"><h2>扫号码牌收银</h2></div>
      <div className="flex-row" style={{ marginBottom: 12 }}>
        {[{ k: 'scan', l: '扫码' }, { k: 'cart', l: `购物车(${cart.length})` }, { k: 'history', l: '记录' }].map(t => (
          <span key={t.k} className={`tag ${tab === t.k ? 'tag-blue' : 'tag-gray'}`} style={{ cursor: 'pointer' }} onClick={() => setTab(t.k as any)}>{t.l}</span>
        ))}
      </div>

      {error && !showPayModal && <div className="card" style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>{error}</div>}

      {tab === 'scan' && (
        <>
          <div className="card">
            <div className="form-item"><label>扫描/输入号码牌编码</label>
              <div className="flex-row">
                <input className="input" value={scanInput} onChange={e => setScanInput(e.target.value)} placeholder="输入或扫描号码牌编码" />
                <button className="btn btn-primary" onClick={handleScan} disabled={scanLoading}>{scanLoading ? '查询中...' : '扫描'}</button>
              </div>
            </div>
          </div>
          {scanResult && scanResult.plate.status === 0 && (
            <div className="card">
              <h3 style={{ fontSize: 14, marginBottom: 8 }}>{scanResult.product.name}</h3>
              {scanResult.product.skus?.find(s => s.id === scanResult.plate.skuId) && (
                <div className="meta">颜色：{scanResult.product.skus.find(s => s.id === scanResult.plate.skuId)?.color} · 尺码：{scanResult.product.skus.find(s => s.id === scanResult.plate.skuId)?.size}</div>
              )}
              <div className="meta">编码：{scanResult.plate.plateCode}</div>
              <div className="flex-row" style={{ marginTop: 12 }}>
                <button className="btn btn-primary" onClick={handleAddToCart}>加入购物车</button>
                <button className="btn btn-default" onClick={() => setScanResult(null)}>取消</button>
              </div>
            </div>
          )}
          {scanResult && scanResult.plate.status !== 0 && (
            <div className="card"><p style={{ color: '#ff4d4f' }}>该号码牌状态异常：{['可用', '已售', '已退'][scanResult.plate.status]}</p></div>
          )}
        </>
      )}

      {tab === 'cart' && (
        <>
          {cart.length === 0 ? (
            <div className="empty"><div className="icon">🛒</div>购物车为空<br /><span style={{ fontSize: 11 }}>请先扫描号码牌添加商品</span></div>
          ) : (
            <>
              {cart.map((item, i) => (
                <div key={i} className="card flex-between">
                  <div><div style={{ fontSize: 13, fontWeight: 500 }}>{item.productName}</div><div style={{ fontSize: 11, color: '#999' }}>{item.skuColor}/{item.skuSize} ×{item.quantity}</div></div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 14, color: '#ff4d4f' }}>¥{item.price * item.quantity}</div>
                    <button className="btn btn-small btn-danger" onClick={() => removeFromCart(i)}>移除</button>
                  </div>
                </div>
              ))}
              <div className="card"><div className="flex-between" style={{ fontSize: 16, fontWeight: 700 }}><span>合计</span><span style={{ color: '#ff4d4f' }}>¥{cartTotal}</span></div></div>
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setShowPayModal(true)}>结算收银</button>
            </>
          )}
        </>
      )}

      {tab === 'history' && (
        <>
          {loading ? <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</div> : (
            <>
              {orders.map(o => (
                <div key={o.id} className="card">
                  <div className="flex-between">
                    <span style={{ fontSize: 12, color: '#999' }}>{o.orderNo}</span>
                    <span className={`tag ${o.payStatus === 1 ? 'tag-green' : o.payStatus === 2 ? 'tag-red' : 'tag-gray'}`}>
                      {o.payStatus === 1 ? '已支付' : o.payStatus === 2 ? '已退款' : '待支付'}
                    </span>
                  </div>
                  {o.items?.map((it, i) => <div key={i} style={{ fontSize: 12, margin: '2px 0' }}>{it.productName} · {it.skuColor}/{it.skuSize} ×{it.quantity}</div>)}
                  <div className="flex-between" style={{ marginTop: 8 }}>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>¥{o.finalAmount}</span>
                    <span style={{ fontSize: 11, color: '#999' }}>{o.payMethod}</span>
                  </div>
                  {o.payStatus === 1 && <button className="btn btn-small btn-danger" style={{ marginTop: 8 }} onClick={() => handleRefund(o.id)}>退款</button>}
                </div>
              ))}
              {orders.length === 0 && <div className="empty"><div className="icon">📋</div>暂无收银记录</div>}
            </>
          )}
        </>
      )}

      {showPayModal && (
        <div className="modal-overlay" onClick={() => setShowPayModal(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <h3>收银结算</h3>
            <p style={{ textAlign: 'center', fontSize: 24, fontWeight: 700, color: '#ff4d4f', marginBottom: 16 }}>¥{cartTotal - discount}</p>
            <div className="form-item"><label>支付方式</label>
              <select className="input" value={payMethod} onChange={e => setPayMethod(e.target.value)}>
                <option value="cash">现金</option><option value="wechat">微信支付</option><option value="alipay">支付宝</option>
              </select>
            </div>
            <div className="form-item"><label>优惠金额</label><input className="input" type="number" value={discount || ''} onChange={e => setDiscount(Number(e.target.value))} placeholder="抹零/折扣金额" /></div>
            {error && <p style={{ color: '#ff4d4f', fontSize: 12, marginBottom: 8 }}>{error}</p>}
            <button className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} onClick={handleCheckout} disabled={checkingOut}>
              {checkingOut ? '结算中...' : `确认收款 ¥${cartTotal - discount}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
