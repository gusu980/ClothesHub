import { View, Text, Button } from '@tarojs/components';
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
    return <View className="empty"><View className="icon"><Text>⏳</Text></View><Text>加载中...</Text></View>;
  }

  if (!order) {
    return (
      <View className="empty">
        <View className="icon"><Text>📋</Text></View>
        <Text>订单不存在</Text>
        <Button className="btn btn-outline btn-small" style={{ marginTop: 12 }} onClick={() => navigate('/orders')}>返回订单列表</Button>
      </View>
    );
  }

  return (
    <View>
      <View style={{ padding: '12px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #f0f0f0' }}>
        <Button className="btn btn-outline btn-small" onClick={() => navigate(-1)}>←</Button>
        <Text style={{ flex: 1, fontSize: 16, fontWeight: 600 }}>订单支付</Text>
      </View>

      <View style={{ padding: '24px 12px', textAlign: 'center', background: 'linear-gradient(135deg,#ff4d8f,#ff6b9d)', color: '#fff', margin: '0 0 12px' }}>
        <View style={{ fontSize: 14, opacity: 0.9 }}><Text>支付金额</Text></View>
        <View style={{ fontSize: 36, fontWeight: 700, marginTop: 4 }}><Text>¥{order.finalAmount}</Text></View>
        <View style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}><Text>订单号：{order.orderNo}</Text></View>
      </View>

      <View className="card">
        <Text style={{ fontSize: 14, marginBottom: 8, fontWeight: 700 }}>商品信息</Text>
        {order.items?.map((item, i) => (
          <View key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f5f5f5' }}>
            <View>
              <View style={{ fontSize: 13 }}><Text>{item.productName}</Text></View>
              <View style={{ fontSize: 11, color: '#999' }}><Text>{item.skuColor}/{item.skuSize} ×{item.quantity}</Text></View>
            </View>
            <Text style={{ fontSize: 13, color: '#ff4d8f' }}>¥{item.unitPrice * item.quantity}</Text>
          </View>
        ))}
      </View>

      <View className="card">
        <Text style={{ fontSize: 14, marginBottom: 12, fontWeight: 700 }}>选择支付方式</Text>
        {PAY_METHODS.map((method) => (
          <View
            key={method.value}
            onClick={() => setPayMethod(method.value)}
            style={{
              display: 'flex', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f5f5f5',
              gap: 12,
            }}
          >
            <Text style={{ fontSize: 24 }}>{method.icon}</Text>
            <Text style={{ flex: 1, fontSize: 14 }}>{method.label}</Text>
            <View style={{
              width: 20, height: 20, borderRadius: '50%', border: payMethod === method.value ? '6px solid #ff4d8f' : '2px solid #ddd',
              transition: 'border 0.2s',
            }} />
          </View>
        ))}
      </View>

      <View style={{ padding: '24px 12px' }}>
        <Button
          className="btn btn-primary"
          onClick={handlePay}
          disabled={paying}
          style={{ opacity: paying ? 0.7 : 1 }}
        >
          {paying ? '支付中...' : `确认支付 ¥${order.finalAmount}`}
        </Button>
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
