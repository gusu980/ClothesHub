import { View, Text, Button, Image } from '@tarojs/components';
import { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { orderService } from '../../services/order.service';
import type { IOrder } from '../../types/shared';
import { goPage } from '../../utils/tabNav';
import clockIcon from '../../assets/icons/clock.svg';
import orderIcon from '../../assets/icons/order.svg';
import checkIcon from '../../assets/icons/check.svg';
import locationIcon from '../../assets/icons/location.svg';
import truckIcon from '../../assets/icons/truck.svg';
import arrowLeftIcon from '../../assets/icons/arrow-left.svg';

const STATUS_LABEL: Record<string, string> = {
  pending: '待支付',
  paid: '已支付',
  shipped: '已发货',
  completed: '已完成',
  cancelled: '已取消',
  refunding: '退款中',
  refunded: '已退款',
};

const STATUS_STYLE: Record<string, { bg: string; color: string }> = {
  pending: { bg: '#fff7e6', color: '#fa8c16' },
  paid: { bg: '#e6f7ff', color: '#3DA5FF' },
  shipped: { bg: '#f6ffed', color: '#52c41a' },
  completed: { bg: '#f6ffed', color: '#52c41a' },
  cancelled: { bg: '#f5f5f5', color: '#999' },
  refunding: { bg: '#fff0f5', color: '#ff4d8f' },
  refunded: { bg: '#f5f5f5', color: '#999' },
};

const TIMELINE_STEPS = ['待支付', '已支付', '已发货', '已完成'];

function getActiveStep(status: string): number {
  switch (status) {
    case 'pending': return 0;
    case 'paid': return 1;
    case 'shipped': return 2;
    case 'completed': return 3;
    default: return -1;
  }
}

export default function OrderDetailPage() {
  const router = Taro.useRouter();
  const id = router.params.id;
  const orderId = Number(id);

  const [order, setOrder] = useState<IOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await orderService.getDetail(orderId);
        setOrder(res.data);
      } catch {
        setToast('获取订单详情失败');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const handleCancel = async () => {
    if (!order) return;
    setActionLoading(true);
    try {
      await orderService.cancel(orderId);
      showToast('订单已取消');
      const res = await orderService.getDetail(orderId);
      setOrder(res.data);
    } catch (err: any) {
      showToast(err?.message || '取消失败');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePay = () => {
    Taro.navigateTo({ url: '/pages/order/payment?id=' + orderId });
  };

  const handleConfirm = async () => {
    if (!order) return;
    setActionLoading(true);
    try {
      await orderService.confirm(orderId);
      showToast('已确认收货');
      const res = await orderService.getDetail(orderId);
      setOrder(res.data);
    } catch (err: any) {
      showToast(err?.message || '确认收货失败');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRefund = () => {
    Taro.navigateTo({ url: '/pages/order/refund?id=' + orderId });
  };

  /** 去评价：跳评价页并带上订单 id + 首个商品 id（评价按 userId+productId+orderId 校验） */
  const handleReview = () => {
    const firstProductId = order?.items?.[0]?.productId;
    if (!firstProductId) {
      showToast('订单商品信息缺失，无法评价');
      return;
    }
    Taro.navigateTo({ url: `/pages/review/index?productId=${firstProductId}&orderId=${orderId}` });
  };

  if (loading) {
    return <View className="empty"><View className="icon"><Image src={clockIcon} className="icon-img" mode="aspectFit" /></View><Text>加载中...</Text></View>;
  }

  if (!order) {
    return (
      <View className="empty">
        <View className="icon"><Image src={orderIcon} className="icon-img" mode="aspectFit" /></View>
        <Text>订单不存在</Text>
        <Button className="btn btn-outline btn-small" style={{ marginTop: 12 }} onClick={() => goPage('/pages/order/list')}>返回</Button>
      </View>
    );
  }

  const activeStep = getActiveStep(order.status);
  const statusStyle = STATUS_STYLE[order.status] || STATUS_STYLE.cancelled;
  const isCancelled = order.status === 'cancelled' || order.status === 'refunded' || order.status === 'refunding';

  return (
    <View style={{ paddingBottom: 80 }}>
      <View style={{ padding: '12px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #f0f0f0' }}>
        <Button className="btn btn-outline btn-small" onClick={() => goPage('/pages/order/list')}><Image src={arrowLeftIcon} style={{ width: 18, height: 18 }} mode="aspectFit" /></Button>
        <Text style={{ flex: 1, fontSize: 16, fontWeight: 600 }}>订单详情</Text>
        <Text style={{ padding: '2px 10px', borderRadius: 10, fontSize: 12, background: statusStyle.bg, color: statusStyle.color }}>
          {STATUS_LABEL[order.status] || order.status}
        </Text>
      </View>

      {!isCancelled && activeStep >= 0 && (
        <View style={{ padding: '16px 12px' }}>
          <View style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {TIMELINE_STEPS.map((label, idx) => (
              <View key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                <View style={{
                  width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, color: idx <= activeStep ? '#fff' : '#999',
                  background: idx <= activeStep ? 'var(--brand, #FF5470)' : '#e0e0e0',
                }}>
                  {idx < activeStep ? <Image src={checkIcon} style={{ width: 14, height: 14 }} mode="aspectFit" /> : <Text>{idx + 1}</Text>}
                </View>
                <View style={{ fontSize: 11, color: idx <= activeStep ? '#ff4d8f' : '#999', marginTop: 4 }}><Text>{label}</Text></View>
              </View>
            ))}
          </View>
          <View style={{ display: 'flex', alignItems: 'center', marginTop: -36, marginBottom: 24, padding: '0 12px' }}>
            {[0, 1, 2].map((idx) => (
              <View key={idx} style={{ flex: 1, height: 2, background: idx < activeStep ? '#ff4d8f' : '#e0e0e0', margin: '0 -2px' }} />
            ))}
          </View>
        </View>
      )}

      {isCancelled && (
        <View style={{ padding: '12px', margin: '0 12px 12px', background: '#f5f5f5', borderRadius: 8, textAlign: 'center', color: '#999', fontSize: 13 }}>
          <Text>{order.status === 'cancelled' ? '订单已取消' : order.status === 'refunding' ? '退款处理中，请耐心等待' : '退款已完成'}</Text>
        </View>
      )}

      {order.refund && (
        <View className="card">
          <Text style={{ fontSize: 14, marginBottom: 8, fontWeight: 700 }}>退款信息</Text>
          <View style={{ fontSize: 13, color: '#666' }}><Text>退款类型：{order.refund.type === 'refund_only' ? '仅退款' : '退货退款'}</Text></View>
          <View style={{ fontSize: 13, color: '#666', marginTop: 4 }}><Text>退款原因：{order.refund.reason}</Text></View>
          <View style={{ fontSize: 13, color: '#ff4d8f', marginTop: 4 }}><Text>退款金额：¥{order.refund.amount}</Text></View>
          <View style={{ fontSize: 12, color: '#999', marginTop: 4 }}><Text>状态：{order.refund.status}</Text></View>
        </View>
      )}

      {order.addressSnapshot && (
        <View className="card">
          <View style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <Image src={locationIcon} style={{ width: 18, height: 18 }} mode="aspectFit" />
            <Text style={{ fontSize: 14, fontWeight: 700 }}>收货信息</Text>
          </View>
          <View style={{ fontSize: 13 }}><Text>{order.addressSnapshot.name} {order.addressSnapshot.phone}</Text></View>
          <View style={{ fontSize: 12, color: '#999', marginTop: 2 }}>
            <Text>{order.addressSnapshot.province}{order.addressSnapshot.city}{order.addressSnapshot.district} {order.addressSnapshot.detail}</Text>
          </View>
        </View>
      )}

      {order.status === 'shipped' && order.shipNo && (
        <View className="card">
          <View style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <Image src={truckIcon} style={{ width: 18, height: 18 }} mode="aspectFit" />
            <Text style={{ fontSize: 14, fontWeight: 700 }}>物流信息</Text>
          </View>
          <View style={{ fontSize: 13, color: '#666' }}><Text>快递公司：{order.shipCompany || '暂无'}</Text></View>
          <View style={{ fontSize: 13, color: '#666', marginTop: 4 }}><Text>运单号：{order.shipNo}</Text></View>
          <View style={{ fontSize: 12, color: '#999', marginTop: 4 }}><Text>发货时间：{order.shipTime || '暂无'}</Text></View>
        </View>
      )}

      <View className="card">
        <Text style={{ fontSize: 14, marginBottom: 8, fontWeight: 700 }}>商品信息</Text>
        {order.items?.map((item, i) => (
          <View key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: i < (order.items?.length || 0) - 1 ? '1px solid #f5f5f5' : 'none' }}>
            <View>
              <View style={{ fontSize: 13 }}><Text>{item.productName}</Text></View>
              <View style={{ fontSize: 11, color: '#999' }}><Text>{item.skuColor}/{item.skuSize} ×{item.quantity}</Text></View>
            </View>
            <Text style={{ fontSize: 13, color: '#ff4d8f' }}>¥{item.unitPrice * item.quantity}</Text>
          </View>
        ))}
      </View>

      <View className="card">
        <View style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <Text style={{ fontSize: 13, color: '#666' }}>商品总额</Text>
          <Text style={{ fontSize: 13 }}>¥{order.totalAmount}</Text>
        </View>
        {order.discountAmount > 0 && (
          <View style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <Text style={{ fontSize: 13, color: '#666' }}>优惠</Text>
            <Text style={{ fontSize: 13, color: '#ff4d8f' }}>-¥{order.discountAmount}</Text>
          </View>
        )}
        <View style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, paddingTop: 8, borderTop: '1px solid #f0f0f0' }}>
          <Text style={{ fontSize: 15, fontWeight: 600 }}>实付</Text>
          <Text style={{ fontSize: 18, fontWeight: 700, color: '#ff4d8f' }}>¥{order.finalAmount}</Text>
        </View>
      </View>

      <View className="card" style={{ fontSize: 12, color: '#999' }}>
        <View><Text>订单号：{order.orderNo}</Text></View>
        <View style={{ marginTop: 4 }}><Text>创建时间：{order.createdAt}</Text></View>
        {order.payTime && <View style={{ marginTop: 4 }}><Text>支付时间：{order.payTime}</Text></View>}
        {order.completeTime && <View style={{ marginTop: 4 }}><Text>完成时间：{order.completeTime}</Text></View>}
      </View>

      <View style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 430, background: '#fff', padding: '10px 12px', display: 'flex', gap: 8, borderTop: '1px solid #eee', zIndex: 50 }}>
        {order.status === 'pending' && (
          <>
            <Button className="btn btn-outline" style={{ flex: 1 }} onClick={handleCancel} disabled={actionLoading}>取消订单</Button>
            <Button className="btn btn-primary" style={{ flex: 1 }} onClick={handlePay}>去支付</Button>
          </>
        )}
        {order.status === 'shipped' && (
          <>
            <Button className="btn btn-outline" style={{ flex: 1 }} onClick={handleRefund}>申请售后</Button>
            <Button className="btn btn-primary" style={{ flex: 1 }} onClick={handleConfirm} disabled={actionLoading}>确认收货</Button>
          </>
        )}
        {order.status === 'completed' && (
          <>
            <Button className="btn btn-outline" style={{ flex: 1 }} onClick={handleRefund}>申请售后</Button>
            <Button className="btn btn-primary" style={{ flex: 1 }} onClick={handleReview}>去评价</Button>
          </>
        )}
        {order.status === 'paid' && (
          <Button className="btn btn-outline" style={{ width: '100%' }} onClick={handleRefund}>申请售后</Button>
        )}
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
