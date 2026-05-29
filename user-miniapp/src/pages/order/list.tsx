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
    return <div className="empty"><div className="icon">⏳</div>加载中...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <button className="btn btn-outline btn-small" onClick={() => navigate('/profile')}>← 返回</button>
        <h2 style={{ marginTop: 8 }}>我的订单</h2>
      </div>
      {orders.length === 0 ? (
        <div className="empty"><div className="icon">📋</div>暂无订单</div>
      ) : (
        orders.map(o => (
          <div key={o.id} className="card" style={{ cursor: 'pointer' }} onClick={() => navigate(`/orders/${o.id}`)}>
            <div className="flex-between" style={{ marginBottom: 8 }}>
              <span style={{ fontSize: 12, color: '#999' }}>{o.orderNo}</span>
              <span className={`order-status status-${o.status === 'completed' ? 'shipped' : o.status === 'cancelled' ? 'closed' : o.status}`}>{statusMap[o.status] || o.status}</span>
            </div>
            {o.items?.map((it, i) => (
              <div key={i} style={{ fontSize: 12, margin: '2px 0' }}>{it.productName} · {it.skuColor}/{it.skuSize} ×{it.quantity}</div>
            ))}
            <div className="flex-between" style={{ marginTop: 8 }}>
              <span style={{ fontSize: 16, fontWeight: 700 }}>¥{o.finalAmount}</span>
            </div>
            {o.status === 'pending' && (
              <div className="flex-row" style={{ marginTop: 8, justifyContent: 'flex-end' }} onClick={(e) => e.stopPropagation()}>
                <button className="btn btn-outline btn-small" onClick={() => handleCancel(o.id)}>取消</button>
                <button className="btn btn-primary btn-small" onClick={() => navigate(`/order/payment/${o.id}`)}>去支付</button>
              </div>
            )}
          </div>
        ))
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
