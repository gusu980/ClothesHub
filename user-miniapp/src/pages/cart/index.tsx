import { View, Text, Input, Button } from '@tarojs/components';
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
    return <View className="empty"><View className="icon"><Text>⏳</Text></View><Text>加载中...</Text></View>;
  }

  return (
    <View>
      <View className="page-header"><Text style={{ fontSize: 18, color: '#333', fontWeight: 700 }}>购物车</Text></View>
      {cartItems.length === 0 ? (
        <View className="empty">
          <View className="icon"><Text>🛒</Text></View>
          <Text>购物车空空如也</Text>
          <View><Button className="btn btn-outline btn-small" style={{ marginTop: 12 }} onClick={() => navigate('/home')}>去逛逛</Button></View>
        </View>
      ) : (
        <>
          {cartItems.map(item => (
            <View key={item.id} className="card flex-row" style={{ alignItems: 'flex-start' }}>
              <Input
                type="checkbox"
                checked={item.checked === 1}
                onClick={() => handleToggleCheck(item)}
                style={{ marginTop: 4 }}
              />
              <View style={{ width: 80, height: 80, background: '#f0f0f0', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, flexShrink: 0 }}>
                <Text>👗</Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ fontSize: 13, fontWeight: 500 }}><Text>{item.product?.name || '商品'}</Text></View>
                <View style={{ fontSize: 11, color: '#999' }}><Text>{item.sku?.color || ''}/{item.sku?.size || ''}</Text></View>
                <View className="flex-between" style={{ marginTop: 4 }}>
                  <Text style={{ fontSize: 16, fontWeight: 700, color: '#ff4d8f' }}>¥{item.sku?.price || 0}</Text>
                  <View className="flex-row">
                    <Button className="btn btn-outline btn-small" onClick={() => handleUpdateQuantity(item, item.quantity - 1)}>-</Button>
                    <Text style={{ fontSize: 14, fontWeight: 500 }}>{item.quantity}</Text>
                    <Button className="btn btn-outline btn-small" onClick={() => handleUpdateQuantity(item, item.quantity + 1)}>+</Button>
                  </View>
                </View>
              </View>
            </View>
          ))}
          <View style={{ position: 'fixed', bottom: 56, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 430, background: '#fff', padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 12, borderTop: '1px solid #eee', zIndex: 50 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, color: '#333' }}>合计 </Text>
              <Text style={{ fontSize: 22, fontWeight: 700, color: '#ff4d8f' }}>¥{total.toFixed(2)}</Text>
            </View>
            <Button className="btn btn-primary" style={{ width: 120 }} disabled={selectedCount === 0} onClick={() => navigate('/order/confirm')}>结算({selectedCount})</Button>
          </View>
        </>
      )}

      {/* Toast */}
      {toast && (
        <View style={{
          position: 'fixed', top: '40%', left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.75)', color: '#fff', padding: '10px 24px',
          borderRadius: 8, fontSize: 14, zIndex: 999, whiteSpace: 'nowrap',
        }}>
          <Text>{toast}</Text>
        </View>
      )}
    </View>
  );
}
