import { View, Text, Button } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderService } from '../../services/order.service';
import type { IOrder } from '@clotheshub/shared';

const statusMap: Record<string, string> = {
  pending: '待支付',
  paid: '已支付',
  shipped: '已发货',
  completed: '已完成',
  cancelled: '已取消',
  refunding: '退款中',
  refunded: '已退款',
};

export default function OrderListPage() {
  const navigate = useNavigate();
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
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'cancelled' as any } : o));
    } catch {
      showToast('取消失败');
    }
  };

  if (loading) {
    return <View className="empty"><View className="icon"><Text>⏳</Text></View><Text>加载中...</Text></View>;
  }

  return (
    <View>
      <View className="page-header">
        <Button className="btn btn-outline btn-small" onClick={() => navigate('/profile')}>← 返回</Button>
        <Text style={{ marginTop: 8, fontSize: 18, color: '#333', fontWeight: 700 }}>我的订单</Text>
      </View>
      {orders.length === 0 ? (
        <View className="empty"><View className="icon"><Text>📋</Text></View><Text>暂无订单</Text></View>
      ) : (
        orders.map(o => (
          <View key={o.id} className="card" onClick={() => navigate(`/orders/${o.id}`)}>
            <View className="flex-between" style={{ marginBottom: 8 }}>
              <Text style={{ fontSize: 12, color: '#999' }}>{o.orderNo}</Text>
              <Text className={`order-status status-${o.status === 'completed' ? 'shipped' : o.status === 'cancelled' ? 'closed' : o.status}`}>{statusMap[o.status] || o.status}</Text>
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
                <Button className="btn btn-outline btn-small" onClick={() => handleCancel(o.id)}>取消</Button>
                <Button className="btn btn-primary btn-small" onClick={() => navigate(`/order/payment/${o.id}`)}>去支付</Button>
              </View>
            )}
          </View>
        ))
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
