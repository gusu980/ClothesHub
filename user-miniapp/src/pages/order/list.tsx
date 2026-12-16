import { View, Text, Button, Image } from '@tarojs/components';
import { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { orderService } from '../../services/order.service';
import type { IOrder } from '../../types/shared';
import { OrderStatus } from '../../types/shared';
import orderIcon from '../../assets/icons/order.svg';
import PageHeader from '../../components/PageHeader';

const statusMap: Record<string, string> = {
  pending: '待支付',
  paid: '已支付',
  shipped: '已发货',
  completed: '已完成',
  cancelled: '已取消',
  refunding: '退款中',
  refunded: '已退款',
};

/** 订单状态 → 语义色类（数据驱动，映射全局 .status-tag-* 体系） */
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

export default function OrderListPage() {
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await orderService.getList({ page: 1, pageSize: 50 });
        setOrders(res.data.list || []);
      } catch {
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const handleCancel = async (id: number) => {
    try {
      await orderService.cancel(id);
      showToast('订单已取消');
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status: OrderStatus.CANCELLED } : o));
    } catch {
      showToast('取消失败');
    }
  };

  if (loading) {
    return (
      <View className="page">
        <PageHeader title="我的订单" fallbackUrl="/pages/profile/index" fallbackIsTab />
        <View className="loading-state">
          <View className="loading-spinner" />
          <Text className="loading-text">加载中...</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="page">
      <PageHeader
        title="我的订单"
        fallbackUrl="/pages/profile/index"
        fallbackIsTab
      />
      {orders.length === 0 ? (
        <View className="empty-state">
          <View className="empty-state-icon"><Image src={orderIcon} className="empty-state-img" mode="aspectFit" /></View>
          <Text className="empty-state-title">暂无订单</Text>
          <Text className="empty-state-desc">去挑选心仪的好物吧</Text>
        </View>
      ) : (
        orders.map(o => (
          <View key={o.id} className="card" onClick={() => Taro.navigateTo({ url: '/pages/order/detail?id=' + o.id })}>
            <View className="flex-between" style={{ marginBottom: 8 }}>
              <Text style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{o.orderNo}</Text>
              <Text className={`status-tag ${statusTagClass(o.status)}`}>{statusMap[o.status] || o.status}</Text>
            </View>
            {o.items?.map((it, i) => (
              <View key={i} style={{ fontSize: 12, margin: '2px 0' }}>
                <Text>{it.productName} · {it.skuColor}/{it.skuSize} ×{it.quantity}</Text>
              </View>
            ))}
            <View className="flex-between" style={{ marginTop: 8 }}>
              <Text style={{ fontSize: 16, fontWeight: 700 }}>¥{o.finalAmount}</Text>
            </View>
            {o.status === 'pending' && (
              <View className="flex-row" style={{ marginTop: 8, justifyContent: 'flex-end' }} onClick={(e: any) => e.stopPropagation()}>
                <Button className="btn btn-outline btn-sm" onClick={() => handleCancel(o.id)}>取消</Button>
                <Button className="btn btn-primary btn-sm" onClick={() => Taro.navigateTo({ url: '/pages/order/payment?id=' + o.id })}>去支付</Button>
              </View>
            )}
          </View>
        ))
      )}

      {/* Toast */}
      {toast && (
        <View className="toast-inline">
          <Text>{toast}</Text>
        </View>
      )}
    </View>
  );
}