import { View, Text, Button } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { cartService } from '../../services/cart.service';
import { addressService } from '../../services/address.service';
import { couponService } from '../../services/coupon.service';
import { orderService } from '../../services/order.service';
import type { ICartItem, IAddress, IUserCoupon } from '@clotheshub/shared';

export default function OrderConfirmPage() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState<ICartItem[]>([]);
  const [addresses, setAddresses] = useState<IAddress[]>([]);
  const [coupons, setUserCoupons] = useState<IUserCoupon[]>([]);
  const [addrId, setAddrId] = useState(0);
  const [couponId] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cartRes, addrRes, couponRes] = await Promise.all([
          cartService.getList(),
          addressService.getList(),
          couponService.getList(),
        ]);
        const items = (cartRes.data || []).filter(i => i.checked === 1);
        setCartItems(items);
        const addrList = addrRes.data || [];
        setAddresses(addrList);
        const defaultAddr = addrList.find(a => a.isDefault === 1);
        if (defaultAddr) setAddrId(defaultAddr.id);
        setUserCoupons(couponRes.data || []);
      } catch {
        // handle error
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const selectedItems = cartItems;
  const total = selectedItems.reduce((s, i) => s + (i.sku?.price || 0) * i.quantity, 0);

  const selectedCoupon = couponId ? coupons.find(c => c.couponId === couponId) : null;
  const discount = selectedCoupon?.coupon?.value || 0;

  const handleSubmit = async () => {
    if (!addrId) {
      showToast('请选择收货地址');
      return;
    }
    if (selectedItems.length === 0) {
      showToast('购物车为空');
      return;
    }

    setSubmitting(true);
    try {
      const items = selectedItems.map(i => ({
        productId: i.productId,
        skuId: i.skuId,
        quantity: i.quantity,
      }));
      const res = await orderService.create({
        items,
        addressId: addrId,
        couponId,
      });
      const order = res.data;
      showToast('下单成功！');
      setTimeout(() => navigate(`/order/payment/${order.id}`), 1000);
    } catch (err: any) {
      showToast(err?.message || '下单失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <View className="empty"><View className="icon"><Text>⏳</Text></View><Text>加载中...</Text></View>;
  }

  if (selectedItems.length === 0) {
    return (
      <View className="empty">
        <View className="icon"><Text>🛒</Text></View>
        <Text>购物车为空</Text>
        <Button className="btn btn-outline btn-small" style={{ marginTop: 12 }} onClick={() => navigate('/home')}>返回</Button>
      </View>
    );
  }

  const selectedAddress = addresses.find(a => a.id === addrId);

  return (
    <View>
      <View className="page-header">
        <Button className="btn btn-outline btn-small" onClick={() => navigate('/cart')}>← 返回</Button>
        <Text style={{ marginTop: 8, fontSize: 18, color: '#333', fontWeight: 700 }}>确认订单</Text>
      </View>

      <View className="card" onClick={() => navigate('/profile/address')}>
        <View className="flex-between">
          <Text style={{ fontSize: 14, fontWeight: 700 }}>收货地址</Text>
          <Text style={{ color: '#ccc' }}>›</Text>
        </View>
        {selectedAddress ? (
          <View>
            <View style={{ fontSize: 13 }}><Text>{selectedAddress.name} {selectedAddress.phone}</Text></View>
            <View style={{ fontSize: 12, color: '#999' }}><Text>{selectedAddress.province}{selectedAddress.city}{selectedAddress.district} {selectedAddress.detail}</Text></View>
          </View>
        ) : (
          <View style={{ fontSize: 13, color: '#999' }}><Text>请选择收货地址</Text></View>
        )}
      </View>

      <View className="card">
        <Text style={{ fontSize: 14, marginBottom: 8, fontWeight: 700 }}>商品信息</Text>
        {selectedItems.map(i => (
          <View key={i.id} className="flex-between" style={{ padding: '6px 0', borderBottom: '1px solid #f5f5f5' }}>
            <Text style={{ fontSize: 13 }}>{i.product?.name || '商品'}</Text>
            <Text style={{ fontSize: 12, color: '#999' }}>{i.sku?.color || ''}/{i.sku?.size || ''} ×{i.quantity}</Text>
            <Text style={{ fontSize: 13, color: '#ff4d8f' }}>¥{((i.sku?.price || 0) * i.quantity).toFixed(2)}</Text>
          </View>
        ))}
      </View>

      <View className="card" onClick={() => navigate('/profile/coupons')}>
        <View className="flex-between">
          <Text style={{ fontSize: 14, fontWeight: 700 }}>优惠券</Text>
          <Text style={{ color: '#ccc' }}>›</Text>
        </View>
        {selectedCoupon ? (
          <Text className="tag tag-pink">优惠¥{discount}</Text>
        ) : (
          <Text style={{ fontSize: 12, color: '#999' }}>未选择</Text>
        )}
      </View>

      <View className="card">
        <View className="flex-between" style={{ marginBottom: 4 }}><Text style={{ fontSize: 13 }}>商品总额</Text><Text>¥{total.toFixed(2)}</Text></View>
        <View className="flex-between" style={{ marginBottom: 4 }}><Text style={{ fontSize: 13 }}>优惠</Text><Text style={{ color: '#ff4d8f' }}>-¥{discount.toFixed(2)}</Text></View>
        <View className="flex-between" style={{ marginBottom: 4 }}><Text style={{ fontSize: 13 }}>运费</Text><Text>免运费</Text></View>
        <View className="flex-between" style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #f0f0f0' }}>
          <Text style={{ fontSize: 16, fontWeight: 600 }}>实付</Text>
          <Text style={{ fontSize: 20, fontWeight: 700, color: '#ff4d8f' }}>¥{(total - discount).toFixed(2)}</Text>
        </View>
      </View>

      <View style={{ padding: '0 12px' }}>
        <Button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
          {submitting ? '提交中...' : '提交订单'}
        </Button>
      </View>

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
