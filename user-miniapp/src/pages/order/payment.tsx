import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { orderService } from '../../services/order.service';
import type { IOrder } from '@clotheshub/shared';
import { PayMethod } from '@clotheshub/shared';

const PAY_METHODS = [
  { label: '微信支付', value: PayMethod.WECHAT, icon: '💳' },
  { label: '支付宝', value: PayMethod.ALIPAY, icon: '💰' },
];

export default function PaymentPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const orderId = Number(id);

  const [order, setOrder] = useState<IOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [payMethod, setPayMethod] = useState<string>(PayMethod.WECHAT);
  const [paying, setPaying] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await orderService.getDetail(orderId);
        setOrder(res.data);
      } catch {
        setToast('获取订单信息失败');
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

  const handlePay = async () => {
    if (!order) return;
    setPaying(true);
    try {
      await orderService.pay(orderId, { payMethod: payMethod as any });
      showToast('支付成功！');
      setTimeout(() => navigate(`/orders/${orderId}`), 1000);
    } catch (err: any) {
      showToast(err?.message || '支付失败，请重试');
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return <div className="empty"><div className="icon">⏳</div>加载中...</div>;
  }

  if (!order) {
    return <div className="empty"><div className="icon">📋</div>订单不存在<button className="btn btn-outline btn-small" style={{ marginTop: 12 }} onClick={() => navigate('/orders')}>返回订单列表</button></div>;
  }

  return (
    <div>
      {/* 顶部导航 */}
      <div style={{ padding: '12px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #f0f0f0' }}>
        <button className="btn btn-outline btn-small" onClick={() => navigate(-1)}>←</button>
        <span style={{ flex: 1, fontSize: 16, fontWeight: 600 }}>订单支付</span>
      </div>

      {/* 订单金额 */}
      <div style={{ padding: '24px 12px', textAlign: 'center', background: 'linear-gradient(135deg,#ff4d8f,#ff6b9d)', color: '#fff', margin: '0 0 12px' }}>
        <div style={{ fontSize: 14, opacity: 0.9 }}>支付金额</div>
        <div style={{ fontSize: 36, fontWeight: 700, marginTop: 4 }}>¥{order.finalAmount}</div>
        <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>订单号：{order.orderNo}</div>
      </div>

      {/* 商品信息 */}
      <div className="card">
        <h3 style={{ fontSize: 14, marginBottom: 8 }}>商品信息</h3>
        {order.items?.map((item, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f5f5f5' }}>
            <div>
              <div style={{ fontSize: 13 }}>{item.productName}</div>
              <div style={{ fontSize: 11, color: '#999' }}>{item.skuColor}/{item.skuSize} ×{item.quantity}</div>
            </div>
            <span style={{ fontSize: 13, color: '#ff4d8f' }}>¥{item.unitPrice * item.quantity}</span>
          </div>
        ))}
      </div>

      {/* 支付方式 */}
      <div className="card">
        <h3 style={{ fontSize: 14, marginBottom: 12 }}>选择支付方式</h3>
        {PAY_METHODS.map((method) => (
          <div
            key={method.value}
            onClick={() => setPayMethod(method.value)}
            style={{
              display: 'flex', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f5f5f5',
              cursor: 'pointer', gap: 12,
            }}
          >
            <span style={{ fontSize: 24 }}>{method.icon}</span>
            <span style={{ flex: 1, fontSize: 14 }}>{method.label}</span>
            <div style={{
              width: 20, height: 20, borderRadius: '50%', border: payMethod === method.value ? '6px solid #ff4d8f' : '2px solid #ddd',
              transition: 'border 0.2s',
            }} />
          </div>
        ))}
      </div>

      {/* 确认支付按钮 */}
      <div style={{ padding: '24px 12px' }}>
        <button
          className="btn btn-primary"
          onClick={handlePay}
          disabled={paying}
          style={{ opacity: paying ? 0.7 : 1 }}
        >
          {paying ? '支付中...' : `确认支付 ¥${order.finalAmount}`}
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
