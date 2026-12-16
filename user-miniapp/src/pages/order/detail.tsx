import { View, Text, Button, Image } from '@tarojs/components';
import { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { orderService } from '../../services/order.service';
import type { IOrder } from '../../types/shared';
import { goPage } from '../../utils/tabNav';
import orderIcon from '../../assets/icons/order.svg';
import checkIcon from '../../assets/icons/check.svg';
import locationIcon from '../../assets/icons/location.svg';
import truckIcon from '../../assets/icons/truck.svg';
import PageHeader from '../../components/PageHeader';

const STATUS_LABEL: Record<string, string> = {
  pending: '待支付',
  paid: '已支付',
  shipped: '已发货',
  completed: '已完成',
  cancelled: '已取消',
  refunding: '退款中',
  refunded: '已退款',
};

/** 订单状态 → 语义 token（全局 .status-tag-* 体系，弃用 antd 色板） */
function statusTagClass(status: string): string {
  switch (status) {
    case 'pending': return 'status-tag-warning';
    case 'paid': return 'status-tag-info';
    case 'shipped': return 'status-tag-info';
    case 'completed': return 'status-tag-success';
    case 'refunding': return 'status-tag-danger';
    case 'cancelled':
    case 'refunded': return 'status-tag-muted';
    default: return 'status-tag-muted';
  }
}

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
    return (
      <View className="page">
        <PageHeader title="订单详情" fallbackUrl="/pages/order/list" />
        <View className="loading-state">
          <View className="loading-spinner" />
          <Text className="loading-text">加载中...</Text>
        </View>
      </View>
    );
  }

  if (!order) {
    return (
      <View className="page">
        <PageHeader title="订单详情" fallbackUrl="/pages/order/list" />
        <View className="empty-state">
          <View className="empty-state-icon"><Image src={orderIcon} className="empty-state-img" mode="aspectFit" /></View>
          <Text className="empty-state-title">订单不存在</Text>
          <Button className="btn btn-outline btn-sm" style={{ marginTop: 16 }} onClick={() => goPage('/pages/order/list')}>返回</Button>
        </View>
      </View>
    );
  }

  const activeStep = getActiveStep(order.status);
  const isCancelled = order.status === 'cancelled' || order.status === 'refunded' || order.status === 'refunding';

  return (
    <View className="page">
      <PageHeader
        title="订单详情"
        fallbackUrl="/pages/order/list"
        extra={<Text className={`status-tag ${statusTagClass(order.status)}`}>{STATUS_LABEL[order.status] || order.status}</Text>}
      />

      {!isCancelled && activeStep >= 0 && (
        <View className="card">
          <View style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {TIMELINE_STEPS.map((label, idx) => (
              <View key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                <View style={{
                  width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, color: idx <= activeStep ? '#fff' : 'var(--color-text-muted)',
                  background: idx <= activeStep ? 'var(--color-primary)' : 'var(--color-border-subtle)',
                }}>
                  {idx < activeStep ? <Image src={checkIcon} style={{ width: 14, height: 14 }} mode="aspectFit" /> : <Text>{idx + 1}</Text>}
                </View>
                <View style={{ fontSize: 11, color: idx <= activeStep ? 'var(--color-primary)' : 'var(--color-text-muted)', marginTop: 4 }}><Text>{label}</Text></View>
              </View>
            ))}
          </View>
          <View style={{ display: 'flex', alignItems: 'center', marginTop: -36, marginBottom: 24, padding: '0 var(--space-4)' }}>
            {[0, 1, 2].map((idx) => (
              <View key={idx} style={{ flex: 1, height: 2, background: idx < activeStep ? 'var(--color-primary)' : 'var(--color-border-subtle)', margin: '0 -2px' }} />
            ))}
          </View>
        </View>
      )}

      {isCancelled && (
        <View className="card" style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>
          <Text>{order.status === 'cancelled' ? '订单已取消' : order.status === 'refunding' ? '退款处理中，请耐心等待' : '退款已完成'}</Text>
        </View>
      )}

      {order.refund && (
        <View className="card">
          <Text className="card-section-title">退款信息</Text>
          <View style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}><Text>退款类型：{order.refund.type === 'refund_only' ? '仅退款' : '退货退款'}</Text></View>
          <View style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 4 }}><Text>退款原因：{order.refund.reason}</Text></View>
          <View style={{ fontSize: 13, color: 'var(--color-primary)', marginTop: 4 }}><Text>退款金额：¥{order.refund.amount}</Text></View>
          <View style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}><Text>状态：{order.refund.status}</Text></View>
        </View>
      )}

      {order.addressSnapshot && (
        <View className="card">
          <View className="flex-row" style={{ gap: 6, marginBottom: 8 }}>
            <Image src={locationIcon} style={{ width: 18, height: 18 }} mode="aspectFit" />
            <Text className="card-section-title" style={{ marginBottom: 0 }}>收货信息</Text>
          </View>
          <View style={{ fontSize: 13 }}><Text>{order.addressSnapshot.name} {order.addressSnapshot.phone}</Text></View>
          <View style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
            <Text>{order.addressSnapshot.province}{order.addressSnapshot.city}{order.addressSnapshot.district} {order.addressSnapshot.detail}</Text>
          </View>
        </View>
      )}

      {order.status === 'shipped' && order.shipNo && (
        <View className="card">
          <View className="flex-row" style={{ gap: 6, marginBottom: 8 }}>
            <Image src={truckIcon} style={{ width: 18, height: 18 }} mode="aspectFit" />
            <Text className="card-section-title" style={{ marginBottom: 0 }}>物流信息</Text>
          </View>
          <View style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}><Text>快递公司：{order.shipCompany || '暂无'}</Text></View>
          <View style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 4 }}><Text>运单号：{order.shipNo}</Text></View>
          <View style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}><Text>发货时间：{order.shipTime || '暂无'}</Text></View>
        </View>
      )}

      <View className="card">
        <Text className="card-section-title">商品信息</Text>
        {order.items?.map((item, i) => (
          <View key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: i < (order.items?.length || 0) - 1 ? '1px solid var(--color-border-subtle)' : 'none' }}>
            <View>
              <View style={{ fontSize: 13 }}><Text>{item.productName}</Text></View>
              <View style={{ fontSize: 11, color: 'var(--color-text-muted)' }}><Text>{item.skuColor}/{item.skuSize} ×{item.quantity}</Text></View>
            </View>
            <Text style={{ fontSize: 13, color: 'var(--color-primary)' }}>¥{item.unitPrice * item.quantity}</Text>
          </View>
        ))}
      </View>

      <View className="card">
        <View style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <Text style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>商品总额</Text>
          <Text style={{ fontSize: 13 }}>¥{order.totalAmount}</Text>
        </View>
        {order.discountAmount > 0 && (
          <View style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <Text style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>优惠</Text>
            <Text style={{ fontSize: 13, color: 'var(--color-primary)' }}>-¥{order.discountAmount}</Text>
          </View>
        )}
        <View style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--color-border-subtle)' }}>
          <Text style={{ fontSize: 15, fontWeight: 600 }}>实付</Text>
          <Text style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-primary)' }}>¥{order.finalAmount}</Text>
        </View>
      </View>

      <View className="card" style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
        <View><Text>订单号：{order.orderNo}</Text></View>
        <View style={{ marginTop: 4 }}><Text>创建时间：{order.createdAt}</Text></View>
        {order.payTime && <View style={{ marginTop: 4 }}><Text>支付时间：{order.payTime}</Text></View>}
        {order.completeTime && <View style={{ marginTop: 4 }}><Text>完成时间：{order.completeTime}</Text></View>}
      </View>

      <View style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 430, background: 'var(--color-surface)', padding: '10px var(--space-4)', display: 'flex', gap: 8, borderTop: '1px solid var(--color-border-subtle)', zIndex: 50 }}>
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
        <View className="toast-inline">
          <Text>{toast}</Text>
        </View>
      )}
    </View>
  );
}