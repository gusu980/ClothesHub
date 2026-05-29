import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderService } from '../../services/order.service';
import type { IOrder } from '@clotheshub/shared';

const statusMap: Record<string, string> = { pending: '待支付', paid: '已支付', shipped: '已发货', completed: '已完成', received: '已完成', refunding: '退款中', refunded: '已退款', closed: '已关闭', cancelled: '已取消' };
const statusColor: Record<string, string> = { pending: 'tag-orange', paid: 'tag-blue', shipped: 'tag-green' };

export default function OrderListPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await orderService.getList({
        status: status || undefined,
        page: 1,
        pageSize: 20,
      });
      setOrders(res.data?.list || []);
      setTotal(res.data?.total || 0);
    } catch (err: any) {
      setError(err.message || '加载订单失败');
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleShip = async (id: number) => {
    const no = prompt('请输入快递单号：');
    if (!no) return;
    const company = prompt('请输入快递公司：') || '默认快递';
    try {
      await orderService.ship(id, { shipNo: no, shipCompany: company });
      loadOrders();
    } catch (err: any) {
      alert(err.message || '发货失败');
    }
  };

  return (
    <div>
      <div className="page-header"><h2>订单管理</h2><p>{total} 个订单</p></div>
      <div className="flex-row" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
        {[{ v: '', l: '全部' }, { v: 'pending', l: '待支付' }, { v: 'paid', l: '已支付' }, { v: 'shipped', l: '已发货' }].map(s => (
          <span key={s.v} className={`tag ${status === s.v ? 'tag-blue' : 'tag-gray'}`} style={{ cursor: 'pointer' }} onClick={() => setStatus(s.v)}>{s.l}</span>
        ))}
      </div>

      {error && <div className="card" style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>{error}</div>}

      {loading ? <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</div> : (
        <>
          {orders.map(o => (
            <div key={o.id} className="card" onClick={() => navigate(`/orders/${o.id}`)}>
              <div className="flex-between"><span style={{ fontSize: 12, color: '#999' }}>{o.orderNo}</span><span className={`tag ${statusColor[o.status] || 'tag-gray'}`}>{statusMap[o.status] || o.status}</span></div>
              {o.items && o.items.map((it, i) => <div key={i} style={{ fontSize: 13, margin: '4px 0' }}>{it.productName} · {it.skuColor}/{it.skuSize} ×{it.quantity}</div>)}
              <div className="flex-between" style={{ marginTop: 8 }}>
                <span style={{ fontSize: 14, color: '#ff4d4f', fontWeight: 600 }}>¥{o.finalAmount}</span>
                <span style={{ fontSize: 11, color: '#999' }}>{o.createdAt ? new Date(o.createdAt).toLocaleString() : ''}</span>
              </div>
              {o.status === 'paid' && <button className="btn btn-primary btn-small" style={{ marginTop: 8 }} onClick={e => { e.stopPropagation(); handleShip(o.id); }}>确认发货</button>}
            </div>
          ))}
          {orders.length === 0 && <div className="empty"><div className="icon">📋</div>暂无订单</div>}
        </>
      )}
    </div>
  );
}
