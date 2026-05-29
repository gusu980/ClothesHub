import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { orderService } from '../../services/order.service';
import type { IOrder } from '@clotheshub/shared';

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
  paid: { bg: '#e6f7ff', color: '#1890ff' },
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
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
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
    navigate(`/order/payment/${orderId}`);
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
    navigate(`/orders/${orderId}/refund`);
  };

  if (loading) {
    return <div className="empty"><div className="icon">⏳</div>加载中...</div>;
  }

  if (!order) {
    return <div className="empty"><div className="icon">📋</div>订单不存在<button className="btn btn-outline btn-small" style={{ marginTop: 12 }} onClick={() => navigate('/orders')}>返回</button></div>;
  }

  const activeStep = getActiveStep(order.status);
  const statusStyle = STATUS_STYLE[order.status] || STATUS_STYLE.cancelled;
  const isCancelled = order.status === 'cancelled' || order.status === 'refunded' || order.status === 'refunding';

  return (
    <div style={{ paddingBottom: 80 }}>
      {/* 顶部导航 */}
      <div style={{ padding: '12px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #f0f0f0' }}>
        <button className="btn btn-outline btn-small" onClick={() => navigate('/orders')}>←</button>
        <span style={{ flex: 1, fontSize: 16, fontWeight: 600 }}>订单详情</span>
        <span style={{ padding: '2px 10px', borderRadius: 10, fontSize: 12, background: statusStyle.bg, color: statusStyle.color }}>
          {STATUS_LABEL[order.status] || order.status}
        </span>
      </div>

      {/* 订单状态时间线 */}
      {!isCancelled && activeStep >= 0 && (
        <div style={{ padding: '16px 12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {TIMELINE_STEPS.map((label, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                <div style={{
                  width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, color: idx <= activeStep ? '#fff' : '#999',
                  background: idx <= activeStep ? 'linear-gradient(135deg,#ff4d8f,#ff6b9d)' : '#e0e0e0',
                }}>
                  {idx < activeStep ? '✓' : idx + 1}
                </div>
                <div style={{ fontSize: 11, color: idx <= activeStep ? '#ff4d8f' : '#999', marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </div>
          {/* 进度条 */}
          <div style={{ display: 'flex', alignItems: 'center', marginTop: -36, marginBottom: 24, padding: '0 12px' }}>
            {[0, 1, 2].map((idx) => (
              <div key={idx} style={{ flex: 1, height: 2, background: idx < activeStep ? '#ff4d8f' : '#e0e0e0', margin: '0 -2px' }} />
            ))}
          </div>
        </div>
      )}

      {/* 取消/退款提示 */}
      {isCancelled && (
        <div style={{ padding: '12px', margin: '0 12px 12px', background: '#f5f5f5', borderRadius: 8, textAlign: 'center', color: '#999', fontSize: 13 }}>
          {order.status === 'cancelled' && '订单已取消'}
          {order.status === 'refunding' && '退款处理中，请耐心等待'}
          {order.status === 'refunded' && '退款已完成'}
        </div>
      )}

      {/* 退款信息 */}
      {order.refund && (
        <div className="card">
          <h3 style={{ fontSize: 14, marginBottom: 8 }}>退款信息</h3>
          <div style={{ fontSize: 13, color: '#666' }}>退款类型：{order.refund.type === 'refund_only' ? '仅退款' : '退货退款'}</div>
          <div style={{ fontSize: 13, color: '#666', marginTop: 4 }}>退款原因：{order.refund.reason}</div>
          <div style={{ fontSize: 13, color: '#ff4d8f', marginTop: 4 }}>退款金额：¥{order.refund.amount}</div>
          <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>状态：{order.refund.status}</div>
        </div>
      )}

      {/* 收货信息 */}
      {order.addressSnapshot && (
        <div className="card">
          <h3 style={{ fontSize: 14, marginBottom: 8 }}>📍 收货信息</h3>
          <div style={{ fontSize: 13 }}>{order.addressSnapshot.name} {order.addressSnapshot.phone}</div>
          <div style={{ fontSize: 12, color: '#999', marginTop: 2 }}>
            {order.addressSnapshot.province}{order.addressSnapshot.city}{order.addressSnapshot.district} {order.addressSnapshot.detail}
          </div>
        </div>
      )}

      {/* 物流信息 */}
      {order.status === 'shipped' && order.shipNo && (
        <div className="card">
          <h3 style={{ fontSize: 14, marginBottom: 8 }}>🚚 物流信息</h3>
          <div style={{ fontSize: 13, color: '#666' }}>快递公司：{order.shipCompany || '暂无'}</div>
          <div style={{ fontSize: 13, color: '#666', marginTop: 4 }}>运单号：{order.shipNo}</div>
          <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>发货时间：{order.shipTime || '暂无'}</div>
        </div>
      )}

      {/* 商品信息 */}
      <div className="card">
        <h3 style={{ fontSize: 14, marginBottom: 8 }}>商品信息</h3>
        {order.items?.map((item, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: i < (order.items?.length || 0) - 1 ? '1px solid #f5f5f5' : 'none' }}>
            <div>
              <div style={{ fontSize: 13 }}>{item.productName}</div>
              <div style={{ fontSize: 11, color: '#999' }}>{item.skuColor}/{item.skuSize} ×{item.quantity}</div>
            </div>
            <span style={{ fontSize: 13, color: '#ff4d8f' }}>¥{item.unitPrice * item.quantity}</span>
          </div>
        ))}
      </div>

      {/* 金额信息 */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 13, color: '#666' }}>商品总额</span>
          <span style={{ fontSize: 13 }}>¥{order.totalAmount}</span>
        </div>
        {order.discountAmount > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontSize: 13, color: '#666' }}>优惠</span>
            <span style={{ fontSize: 13, color: '#ff4d8f' }}>-¥{order.discountAmount}</span>
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, paddingTop: 8, borderTop: '1px solid #f0f0f0' }}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>实付</span>
          <span style={{ fontSize: 18, fontWeight: 700, color: '#ff4d8f' }}>¥{order.finalAmount}</span>
        </div>
      </div>

      {/* 订单信息 */}
      <div className="card" style={{ fontSize: 12, color: '#999' }}>
        <div>订单号：{order.orderNo}</div>
        <div style={{ marginTop: 4 }}>创建时间：{order.createdAt}</div>
        {order.payTime && <div style={{ marginTop: 4 }}>支付时间：{order.payTime}</div>}
        {order.completeTime && <div style={{ marginTop: 4 }}>完成时间：{order.completeTime}</div>}
      </div>

      {/* 操作按钮 */}
      <div style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 430, background: '#fff', padding: '10px 12px', display: 'flex', gap: 8, borderTop: '1px solid #eee', zIndex: 50 }}>
        {order.status === 'pending' && (
          <>
            <button className="btn btn-outline" style={{ flex: 1 }} onClick={handleCancel} disabled={actionLoading}>取消订单</button>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={handlePay}>去支付</button>
          </>
        )}
        {order.status === 'shipped' && (
          <>
            <button className="btn btn-outline" style={{ flex: 1 }} onClick={handleRefund}>申请售后</button>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleConfirm} disabled={actionLoading}>确认收货</button>
          </>
        )}
        {order.status === 'completed' && (
          <button className="btn btn-outline" style={{ width: '100%' }} onClick={handleRefund}>申请售后</button>
        )}
        {order.status === 'paid' && (
          <button className="btn btn-outline" style={{ width: '100%' }} onClick={handleRefund}>申请售后</button>
        )}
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
