import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { cartService } from '../../services/cart.service';
import type { ICartItem } from '@clotheshub/shared';

export default function CartPage() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState<ICartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const fetchCart = useCallback(async () => {
    try {
      const res = await cartService.getList();
      setCartItems(res.data || []);
    } catch {
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const handleToggleCheck = async (item: ICartItem) => {
    try {
      await cartService.update(item.id, { quantity: item.quantity });
      // Toggle locally
      setCartItems(prev => prev.map(ci =>
        ci.id === item.id ? { ...ci, checked: ci.checked === 1 ? 0 : 1 } : ci
      ));
    } catch {
      showToast('操作失败');
    }
  };

  const handleUpdateQuantity = async (item: ICartItem, newQty: number) => {
    if (newQty <= 0) {
      await handleRemove(item.id);
      return;
    }
    try {
      await cartService.update(item.id, { quantity: newQty });
      setCartItems(prev => prev.map(ci =>
        ci.id === item.id ? { ...ci, quantity: newQty } : ci
      ));
    } catch {
      showToast('更新失败');
    }
  };

  const handleRemove = async (id: number) => {
    try {
      await cartService.remove(id);
      setCartItems(prev => prev.filter(ci => ci.id !== id));
      showToast('已删除');
    } catch {
      showToast('删除失败');
    }
  };

  const selectedItems = cartItems.filter(i => i.checked === 1);
  const total = selectedItems.reduce((sum, i) => sum + (i.sku?.price || 0) * i.quantity, 0);
  const selectedCount = selectedItems.length;

  if (loading) {
    return <div className="empty"><div className="icon">⏳</div>加载中...</div>;
  }

  return (
    <div>
      <div className="page-header"><h2>购物车</h2></div>
      {cartItems.length === 0 ? (
        <div className="empty">
          <div className="icon">🛒</div>购物车空空如也
          <br />
          <button className="btn btn-outline btn-small" style={{ marginTop: 12 }} onClick={() => navigate('/home')}>去逛逛</button>
        </div>
      ) : (
        <>
          {cartItems.map(item => (
            <div key={item.id} className="card flex-row" style={{ alignItems: 'flex-start' }}>
              <input
                type="checkbox"
                checked={item.checked === 1}
                onChange={() => handleToggleCheck(item)}
                style={{ marginTop: 4 }}
              />
              <div style={{ width: 80, height: 80, background: '#f0f0f0', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, flexShrink: 0 }}>👗</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{item.product?.name || '商品'}</div>
                <div style={{ fontSize: 11, color: '#999' }}>{item.sku?.color || ''}/{item.sku?.size || ''}</div>
                <div className="flex-between" style={{ marginTop: 4 }}>
                  <span style={{ fontSize: 16, fontWeight: 700, color: '#ff4d8f' }}>¥{item.sku?.price || 0}</span>
                  <div className="flex-row">
                    <button className="btn btn-outline btn-small" onClick={() => handleUpdateQuantity(item, item.quantity - 1)}>-</button>
                    <span style={{ fontSize: 14, fontWeight: 500 }}>{item.quantity}</span>
                    <button className="btn btn-outline btn-small" onClick={() => handleUpdateQuantity(item, item.quantity + 1)}>+</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          <div style={{ position: 'fixed', bottom: 56, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 430, background: '#fff', padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 12, borderTop: '1px solid #eee', zIndex: 50 }}>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 14, color: '#333' }}>合计 </span>
              <span style={{ fontSize: 22, fontWeight: 700, color: '#ff4d8f' }}>¥{total.toFixed(2)}</span>
            </div>
            <button className="btn btn-primary" style={{ width: 120 }} disabled={selectedCount === 0} onClick={() => navigate('/order/confirm')}>结算({selectedCount})</button>
          </div>
        </>
      )}

      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', top: '40%', left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.75)', color: '#fff', padding: '10px 24px',
          borderRadius: 8, fontSize: 14, zIndex: 999, whiteSpace: 'nowrap',
        }}>
          {toast}
        </div>
      )}
    </div>
  );
}
