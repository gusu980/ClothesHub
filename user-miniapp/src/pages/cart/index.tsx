import { View, Text, Input, Button, Image } from '@tarojs/components';
import { useState, useEffect, useCallback } from 'react';
import Taro from '@tarojs/taro';
import { cartService } from '../../services/cart.service';
import type { ICartItem } from '../../types/shared';
import cartIcon from '../../assets/icons/cart.svg';
import boxIcon from '../../assets/icons/box.svg';
import PageHeader from '../../components/PageHeader';

export default function CartPage() {
  const [cartItems, setCartItems] = useState<ICartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const fetchCart = useCallback(async () => {
    try {
      const res = await cartService.getList();
      setCartItems(res.data || []);
    } catch (err) {
      console.error('[cart] 购物车加载失败', err);
      Taro.showToast({ title: '购物车加载失败', icon: 'none' });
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
    const nextChecked = item.checked === 1 ? 0 : 1;
    try {
      // 服务端 PUT /cart/:id 支持 checked 字段，勾选态持久化到服务端
      await cartService.update(item.id, { quantity: item.quantity, checked: nextChecked });
      setCartItems(prev => prev.map(ci =>
        ci.id === item.id ? { ...ci, checked: nextChecked } : ci
      ));
    } catch (err) {
      console.error('[cart] 勾选状态更新失败', err);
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
    } catch (err) {
      console.error('[cart] 数量更新失败', err);
      showToast('更新失败');
    }
  };

  const handleRemove = async (id: number) => {
    try {
      await cartService.remove(id);
      setCartItems(prev => prev.filter(ci => ci.id !== id));
      showToast('已删除');
    } catch (err) {
      console.error('[cart] 删除失败', err);
      showToast('删除失败');
    }
  };

  const selectedItems = cartItems.filter(i => i.checked === 1);
  const total = selectedItems.reduce((sum, i) => sum + (i.sku?.price || 0) * i.quantity, 0);
  const selectedCount = selectedItems.length;

  if (loading) {
    return (
      <View className="page">
      <PageHeader title="购物车" showBack={false} />
        <View className="loading-state">
          <View className="loading-spinner" />
          <Text className="loading-text">加载中...</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="page">
      <PageHeader title="购物车" showBack={false} />

      {cartItems.length === 0 ? (
        <View className="empty-state">
          <View className="empty-state-icon"><Image src={cartIcon} className="empty-state-img" mode="aspectFit" /></View>
          <Text className="empty-state-title">购物车空空如也</Text>
          <Text className="empty-state-desc">去发现心仪的商品吧</Text>
          <Button className="btn btn-primary btn-sm" style={{ marginTop: 20 }} onClick={() => Taro.switchTab({ url: '/pages/home/index' })}>
            去逛逛
          </Button>
        </View>
      ) : (
        <>
          <View style={{ padding: 'var(--space-3) var(--space-4)' }}>
            {cartItems.map(item => (
              <View
                key={item.id}
                className="card"
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                  padding: 12,
                  marginBottom: 8,
                }}
              >
                <Input
                  type="checkbox"
                  checked={item.checked === 1}
                  onClick={() => handleToggleCheck(item)}
                  style={{ marginTop: 24 }}
                />
                <View style={{
                  width: 80, height: 80,
                  background: 'var(--paper, #FBF6EC)',
                  borderRadius: 10,
                  border: '2px solid var(--color-border-subtle, #E7DFD2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <Image src={boxIcon} style={{ width: 40, height: 40 }} mode="aspectFit" />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={{ fontSize: 14, fontWeight: 500, color: 'var(--color-text)', display: 'block' }}>{item.product?.name || '商品'}</Text>
                  <Text style={{ fontSize: 12, color: 'var(--color-text-muted)', display: 'block', marginTop: 2 }}>{item.sku?.color || ''}/{item.sku?.size || ''}</Text>
                  <View className="flex-between" style={{ marginTop: 8 }}>
                    <Text style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-primary)' }}>¥{item.sku?.price || 0}</Text>
                    <View className="flex-row" style={{ gap: 8 }}>
                      <Button className="btn btn-sm btn-secondary" onClick={() => handleUpdateQuantity(item, item.quantity - 1)}>-</Button>
                      <Text style={{ fontSize: 14, fontWeight: 600, minWidth: 20, textAlign: 'center' }}>{item.quantity}</Text>
                      <Button className="btn btn-sm btn-secondary" onClick={() => handleUpdateQuantity(item, item.quantity + 1)}>+</Button>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* Bottom checkout bar */}
          <View style={{
            position: 'fixed', bottom: 56, left: 0, right: 0,
            background: 'var(--color-surface)',
            padding: '12px 16px',
            paddingBottom: 'calc(12px + env(safe-area-inset-bottom))',
            display: 'flex', alignItems: 'center', gap: 12,
            borderTop: '1px solid var(--color-border-subtle)',
            zIndex: 50,
          }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>合计 </Text>
              <Text style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-primary)' }}>¥{total.toFixed(2)}</Text>
            </View>
            <Button
              className="btn btn-primary"
              style={{ minWidth: 120 }}
              disabled={selectedCount === 0}
              onClick={() => {
                // 带上勾选商品 id，确认订单页据此过滤（与购物车数据源解耦）
                Taro.navigateTo({ url: '/pages/order/confirm?ids=' + selectedItems.map(i => i.id).join(',') });
              }}
            >
              结算({selectedCount})
            </Button>
          </View>
        </>
      )}

      {/* Toast */}
      {toast && (
        <View className="toast-mask">
          <View className="toast-content">
            <Text>{toast}</Text>
          </View>
        </View>
      )}
    </View>
  );
}
