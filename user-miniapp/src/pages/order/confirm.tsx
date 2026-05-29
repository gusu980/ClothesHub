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
    return <div className="empty"><div className="icon">⏳</div>加载中...</div>;
  }

  if (selectedItems.length === 0) {
    return <div className="empty"><div className="icon">🛒</div>购物车为空<button className="btn btn-outline btn-small" style={{ marginTop: 12 }} onClick={() => navigate('/home')}>返回</button></div>;
  }

  const selectedAddress = addresses.find(a => a.id === addrId);

  return (
    <div>
      <div className="page-header">
        <button className="btn btn-outline btn-small" onClick={() => navigate('/cart')}>← 返回</button>
        <h2 style={{ marginTop: 8 }}>确认订单</h2>
      </div>

      <div className="card" onClick={() => navigate('/profile/address')}>
        <div className="flex-between">
          <h3 style={{ fontSize: 14 }}>收货地址</h3>
          <span style={{ color: '#ccc' }}>›</span>
        </div>
        {selectedAddress ? (
          <div>
            <div style={{ fontSize: 13 }}>{selectedAddress.name} {selectedAddress.phone}</div>
            <div style={{ fontSize: 12, color: '#999' }}>{selectedAddress.province}{selectedAddress.city}{selectedAddress.district} {selectedAddress.detail}</div>
          </div>
        ) : (
          <div style={{ fontSize: 13, color: '#999' }}>请选择收货地址</div>
        )}
      </div>

      <div className="card">
        <h3 style={{ fontSize: 14, marginBottom: 8 }}>商品信息</h3>
        {selectedItems.map(i => (
          <div key={i.id} className="flex-between" style={{ padding: '6px 0', borderBottom: '1px solid #f5f5f5' }}>
            <span style={{ fontSize: 13 }}>{i.product?.name || '商品'}</span>
            <span style={{ fontSize: 12, color: '#999' }}>{i.sku?.color || ''}/{i.sku?.size || ''} ×{i.quantity}</span>
            <span style={{ fontSize: 13, color: '#ff4d8f' }}>¥{((i.sku?.price || 0) * i.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>

      <div className="card" onClick={() => navigate('/profile/coupons')}>
        <div className="flex-between">
          <h3 style={{ fontSize: 14 }}>优惠券</h3>
          <span style={{ color: '#ccc' }}>›</span>
        </div>
        {selectedCoupon ? (
          <span className="tag tag-pink">优惠¥{discount}</span>
        ) : (
          <span style={{ fontSize: 12, color: '#999' }}>未选择</span>
        )}
      </div>

      <div className="card">
        <div className="flex-between" style={{ marginBottom: 4 }}><span style={{ fontSize: 13 }}>商品总额</span><span>¥{total.toFixed(2)}</span></div>
        <div className="flex-between" style={{ marginBottom: 4 }}><span style={{ fontSize: 13 }}>优惠</span><span style={{ color: '#ff4d8f' }}>-¥{discount.toFixed(2)}</span></div>
        <div className="flex-between" style={{ marginBottom: 4 }}><span style={{ fontSize: 13 }}>运费</span><span>免运费</span></div>
        <div className="flex-between" style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #f0f0f0' }}>
          <span style={{ fontSize: 16, fontWeight: 600 }}>实付</span>
          <span style={{ fontSize: 20, fontWeight: 700, color: '#ff4d8f' }}>¥{(total - discount).toFixed(2)}</span>
        </div>
      </div>

      <div style={{ padding: '0 12px' }}>
        <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
          {submitting ? '提交中...' : '提交订单'}
        </button>
      </div>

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
