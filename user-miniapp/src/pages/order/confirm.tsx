import { View, Text, Button, Image } from '@tarojs/components';
import { useState, useEffect, useRef } from 'react';
import Taro from '@tarojs/taro';
import { cartService } from '../../services/cart.service';
import { addressService } from '../../services/address.service';
import { couponService } from '../../services/coupon.service';
import { orderService } from '../../services/order.service';
import type { ICartItem, IAddress, IUserCoupon } from '../../types/shared';
import { UserCouponStatus } from '../../types/shared';
import { subscribeOrderDelivery } from '../../utils/subscribe';
import cartIcon from '../../assets/icons/cart.svg';
import chevronIcon from '../../assets/icons/chevron-right.svg';
import PageHeader from '../../components/PageHeader';

export default function OrderConfirmPage() {
  const router = Taro.useRouter();
  // 购物车「结算」跳转时带的勾选商品 id 列表（逗号分隔）
  const selectedIds = (router.params.ids ? String(router.params.ids) : '')
    .split(',')
    .map(Number)
    .filter(n => Number.isFinite(n) && n > 0);

  const [cartItems, setCartItems] = useState<ICartItem[]>([]);
  const [addresses, setAddresses] = useState<IAddress[]>([]);
  const [coupons, setUserCoupons] = useState<IUserCoupon[]>([]);
  const [addrId, setAddrId] = useState(0);
  const [couponId, setCouponId] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showCouponPicker, setShowCouponPicker] = useState(false);
  const [toast, setToast] = useState('');

  const firstShowRef = useRef(true);

  const fetchData = async () => {
    try {
      const [cartRes, addrRes, couponRes] = await Promise.all([
        cartService.getList(),
        addressService.getList(),
        couponService.getList(),
      ]);
      // 优先用结算跳转带来的 ids 过滤；没带 ids 时退回按 checked 过滤
      const items = (cartRes.data || []).filter(i =>
        selectedIds.length > 0 ? selectedIds.includes(i.id) : i.checked === 1
      );
      setCartItems(items);
      const addrList = addrRes.data || [];
      setAddresses(addrList);
      // 默认地址优先；无默认地址（或此前选中的已被删除）时回退到第一个地址
      const defaultAddr = addrList.find(a => a.isDefault === 1);
      const nextAddr = defaultAddr || addrList[0];
      // 保留用户在本页已选且仍然存在的地址
      setAddrId(prev => {
        if (prev && addrList.some(a => a.id === prev)) return prev;
        return nextAddr ? nextAddr.id : 0;
      });
      setUserCoupons(couponRes.data || []);
    } catch (err) {
      console.error('[order-confirm] 数据加载失败', err);
      showToast('加载失败，请返回重试');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 从地址管理/优惠券页返回时刷新列表与选中态（新增/修改地址后能立刻选到）；
  // 首次 useDidShow 与上面的首次加载重叠，跳过避免重复请求
  Taro.useDidShow(() => {
    if (firstShowRef.current) {
      firstShowRef.current = false;
      return;
    }
    fetchData();
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const selectedItems = cartItems;
  const total = selectedItems.reduce((s, i) => s + (i.sku?.price || 0) * i.quantity, 0);

  // 可用优惠券：状态为可使用（status=0）且满足门槛；与服务端下单校验逻辑一致
  const usableCoupons = coupons.filter(
    c => c.status === UserCouponStatus.UNUSED && Number(c.coupon?.minAmount || 0) <= total
  );
  // couponId 存的是 UserCoupon 记录主键 c.id（服务端按 where id = couponId, userId 校验）
  const selectedCoupon = couponId ? coupons.find(c => c.id === couponId && c.status === UserCouponStatus.UNUSED) : null;
  const discount = selectedCoupon
    ? (selectedCoupon.coupon?.type === 'percent'
        ? Math.floor(total * Number(selectedCoupon.coupon.value) / 100)
        : Number(selectedCoupon.coupon?.value || 0))
    : 0;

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
        // 服务端按 userCoupon.id 校验（where id = couponId），因此传所选券记录的主键 id
        couponId,
      });
      const order = res.data;
      showToast('下单成功！');

      // 订阅消息：必须在用户点击「提交订单」的动作链里发起，不能放到 useEffect
      // 未配置模板 ID 时内部静默跳过，不影响下单
      subscribeOrderDelivery();

      setTimeout(() => Taro.navigateTo({ url: '/pages/order/payment?id=' + order.id }), 1000);
    } catch (err: any) {
      showToast(err?.message || '下单失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View className="page">
        <PageHeader title="确认订单" fallbackUrl="/pages/cart/index" fallbackIsTab />
        <View className="loading-state">
          <View className="loading-spinner" />
          <Text className="loading-text">加载中...</Text>
        </View>
      </View>
    );
  }

  if (selectedItems.length === 0) {
    return (
      <View className="page">
        <PageHeader title="确认订单" fallbackUrl="/pages/cart/index" fallbackIsTab />
        <View className="empty-state">
          <View className="empty-state-icon"><Image src={cartIcon} className="empty-state-img" mode="aspectFit" /></View>
          <Text className="empty-state-title">购物车为空</Text>
          <Button className="btn btn-outline btn-sm" style={{ marginTop: 16 }} onClick={() => Taro.switchTab({ url: '/pages/home/index' })}>返回</Button>
        </View>
      </View>
    );
  }

  const selectedAddress = addresses.find(a => a.id === addrId);

  return (
    <View className="page">
      <PageHeader title="确认订单" fallbackUrl="/pages/cart/index" fallbackIsTab />

      <View className="card" onClick={() => Taro.navigateTo({ url: '/pages/profile/address' })}>
        <View className="flex-between">
          <Text className="card-section-title" style={{ marginBottom: 0 }}>收货地址</Text>
          <Image src={chevronIcon} className="chevron" mode="aspectFit" />
        </View>
        {selectedAddress ? (
          <View>
            <View style={{ fontSize: 13 }}><Text>{selectedAddress.name} {selectedAddress.phone}</Text></View>
            <View style={{ fontSize: 12, color: 'var(--color-text-muted)' }}><Text>{selectedAddress.province}{selectedAddress.city}{selectedAddress.district} {selectedAddress.detail}</Text></View>
          </View>
        ) : (
          <View style={{ fontSize: 13, color: 'var(--color-text-muted)' }}><Text>请选择收货地址</Text></View>
        )}
      </View>

      <View className="card">
        <Text className="card-section-title">商品信息</Text>
        {selectedItems.map(i => (
          <View key={i.id} className="flex-between" style={{ padding: '6px 0', borderBottom: '1px solid var(--color-border-subtle)' }}>
            <Text style={{ fontSize: 13 }}>{i.product?.name || '商品'}</Text>
            <Text style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{i.sku?.color || ''}/{i.sku?.size || ''} ×{i.quantity}</Text>
            <Text style={{ fontSize: 13, color: 'var(--color-primary)' }}>¥{((i.sku?.price || 0) * i.quantity).toFixed(2)}</Text>
          </View>
        ))}
      </View>

      <View className="card" onClick={() => setShowCouponPicker(true)}>
        <View className="flex-between">
          <Text className="card-section-title" style={{ marginBottom: 0 }}>优惠券</Text>
          <Image src={chevronIcon} className="chevron" mode="aspectFit" />
        </View>
        {selectedCoupon ? (
          <Text className="tag tag-primary">优惠¥{discount}</Text>
        ) : usableCoupons.length > 0 ? (
          <Text style={{ fontSize: 12, color: 'var(--color-primary)' }}>{usableCoupons.length} 张可用</Text>
        ) : (
          <Text style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>暂无可用优惠券</Text>
        )}
      </View>

      {/* 优惠券选择弹层（服务端 /coupons 已有用户券列表，本页内选择后随下单回填 couponId） */}
      {showCouponPicker && (
        <View className="modal-overlay" onClick={() => setShowCouponPicker(false)}>
          <View className="modal-sheet" onClick={(e: any) => e.stopPropagation()}>
            <Text style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>选择优惠券</Text>
            <View
              style={{ padding: '10px 0', borderBottom: '1px solid var(--color-border-subtle)', fontSize: 13 }}
              onClick={() => { setCouponId(undefined); setShowCouponPicker(false); }}
            >
              <Text>不使用优惠券</Text>
            </View>
            {usableCoupons.map(c => (
              <View
                key={c.id}
                style={{ padding: '10px 0', borderBottom: '1px solid var(--color-border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                onClick={() => { setCouponId(c.id); setShowCouponPicker(false); }}
              >
                <View>
                  <View style={{ fontSize: 13 }}><Text>{c.coupon?.name || '优惠券'}</Text></View>
                  <View style={{ fontSize: 11, color: 'var(--color-text-muted)' }}><Text>满{c.coupon?.minAmount || 0}元可用</Text></View>
                </View>
                <Text style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-primary)' }}>
                  {c.coupon?.type === 'percent' ? `${c.coupon?.value}折` : `¥${c.coupon?.value || 0}`}
                </Text>
              </View>
            ))}
            {usableCoupons.length === 0 && (
              <View style={{ padding: '16px 0', textAlign: 'center', fontSize: 12, color: 'var(--color-text-muted)' }}>
                <Text>暂无满足门槛的可用优惠券</Text>
              </View>
            )}
            <View style={{ marginTop: 12 }}>
              <Button className="btn btn-outline btn-sm" style={{ width: '100%' }} onClick={() => setShowCouponPicker(false)}>关闭</Button>
            </View>
          </View>
        </View>
      )}

      <View className="card">
        <View className="flex-between" style={{ marginBottom: 4 }}><Text style={{ fontSize: 13 }}>商品总额</Text><Text>¥{total.toFixed(2)}</Text></View>
        <View className="flex-between" style={{ marginBottom: 4 }}><Text style={{ fontSize: 13 }}>优惠</Text><Text style={{ color: 'var(--color-primary)' }}>-¥{discount.toFixed(2)}</Text></View>
        <View className="flex-between" style={{ marginBottom: 4 }}><Text style={{ fontSize: 13 }}>运费</Text><Text>免运费</Text></View>
        <View className="flex-between" style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--color-border-subtle)' }}>
          <Text style={{ fontSize: 16, fontWeight: 600 }}>实付</Text>
          <Text style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-primary)' }}>¥{(total - discount).toFixed(2)}</Text>
        </View>
      </View>

      <Button className="btn btn-primary" style={{ width: 'calc(100% - var(--space-8))', margin: '0 var(--space-4)' }} onClick={handleSubmit} disabled={submitting}>
        {submitting ? '提交中...' : '提交订单'}
      </Button>

      {/* Toast */}
      {toast && (
        <View className="toast-inline">
          <Text>{toast}</Text>
        </View>
      )}
    </View>
  );
}