import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { orderService } from '../../services/order.service';
import type { IOrder } from '@clotheshub/shared';

const statusMap: Record<string, string> = { pending: '待支付', paid: '已支付', shipped: '已发货', completed: '已完成', received: '已完成', refunding: '退款中', refunded: '已退款', closed: '已关闭', cancelled: '已取消' };

export default function OrderDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<IOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) loadOrder(Number(id));
  }, [id]);

  const loadOrder = async (orderId: number) => {
    setLoading(true);
    setError('');
    try {
      const res = await orderService.getDetail(orderId);
      setOrder(res.data);
    } catch (err: any) {
      setError(err.message || '加载订单失败');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</div>;
  }

  if (error || !order) {
    return (
      <div className="empty">
        <div className="icon">🔍</div>{error || '订单不存在'}
        <button className="btn btn-default" style={{ marginTop: 12 }} onClick={() => navigate('/orders')}>返回</button>
      </div>
    );
  }

  const o = order;

  return (
    <div>
      <div className="page-header"><button className="btn btn-small btn-default" onClick={() => navigate('/orders')}>← 返回</button></div>
      <div className="card"><div className="flex-between"><h3>{o.orderNo}</h3><span className="tag tag-blue">{statusMap[o.status] || o.status}</span></div></div>
      <div className="card">
        <div className="card-header"><h3>商品信息</h3></div>
        {o.items && o.items.map((it, i) => (
          <div key={i} className="flex-between" style={{ padding: '8px 0', borderBottom: '1px solid #f5f5f5' }}>
            <span style={{ fontSize: 13 }}>{it.productName} · {it.skuColor}/{it.skuSize} ×{it.quantity}</span>
            <span style={{ fontSize: 13, color: '#ff4d4f' }}>¥{it.unitPrice}</span>
          </div>
        ))}
        <div className="flex-between" style={{ marginTop: 12, fontSize: 15 }}><span>实付金额</span><span style={{ color: '#ff4d4f', fontWeight: 700 }}>¥{o.finalAmount}</span></div>
      </div>
      {o.addressSnapshot && (
        <div className="card">
          <div className="card-header"><h3>收货信息</h3></div>
          <p style={{ fontSize: 13 }}>{o.addressSnapshot.name} · {o.addressSnapshot.phone}</p>
          <p style={{ fontSize: 13, color: '#999', marginTop: 4 }}>{o.addressSnapshot.province}{o.addressSnapshot.city}{o.addressSnapshot.district}{o.addressSnapshot.detail}</p>
        </div>
      )}
      <div className="card"><p style={{ fontSize: 12, color: '#999' }}>下单时间：{o.createdAt ? new Date(o.createdAt).toLocaleString() : '-'}</p></div>
    </div>
  );
}
