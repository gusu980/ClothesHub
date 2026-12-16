import { View, Text, Button, Image } from '@tarojs/components';
import { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { orderService } from '../../services/order.service';
import type { IOrder } from '../../types/shared';
import { PayMethod } from '../../types/shared';
import { goPage } from '../../utils/tabNav';
import orderIcon from '../../assets/icons/order.svg';
import payWechatIcon from '../../assets/icons/pay-wechat.svg';
import PageHeader from '../../components/PageHeader';

// 服务端配置商户号后仅支持微信支付（非 wechat 直接抛错），故不提供支付宝选项
const PAY_METHODS = [
  { label: '微信支付', value: PayMethod.WECHAT, icon: payWechatIcon },
];

export default function PaymentPage() {
  const router = Taro.useRouter();
  const id = router.params.id;
  const orderId = Number(id);

  const [order, setOrder] = useState<IOrder | null>(null);
  const [loading, setLoading] = useState(!!id && !Number.isNaN(orderId));
  const [payMethod, setPayMethod] = useState<string>(PayMethod.WECHAT);
  const [paying, setPaying] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    // 路由参数缺失或非法时不发起请求，避免 NaN id 打到服务端
    if (!id || Number.isNaN(orderId)) {
      setToast('订单参数无效');
      setLoading(false);
      return;
    }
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

  /**
   * 支付流程
   * 1) 调/orders/:id/pay
   *    - mode='prepay' → 后端已配置商户号，返回微信支付五参数，需调起 wx.requestPayment
   *    - mode='mock'   → 未配置商户号，后端已直接置为已支付（开发联调用）
   * 2) 预下单模式下，wx.requestPayment 成功后回调 /confirm-pay 由服务端向微信查单核验
   */
  const handlePay = async () => {
    if (!order) return;
    setPaying(true);
    try {
      const res: any = await orderService.pay(orderId, { payMethod: payMethod as any });
      const mode = res?.data?.mode;

      if (mode === 'prepay') {
        await requestWechatPay(res.data.payParams);
        // 服务端查单核验后再置为已支付，不信任前端回调结果
        await orderService.confirmPay(orderId);
        showToast('支付成功！');
      } else {
        // 后端模拟支付已完成
        showToast('支付成功（模拟）');
      }
      setTimeout(() => Taro.redirectTo({ url: '/pages/order/detail?id=' + orderId }), 1000);
    } catch (err: any) {
      showToast(err?.message || '支付失败，请重试');
    } finally {
      setPaying(false);
    }
  };

  /** 调起微信支付 */
  // TODO: signType 与服务端保持一致——server/src/common/wechatPay.ts 使用微信支付 V2 的 MD5 签名；
  // 若服务端升级为 V3/RSA，需同步修改此处，否则 wx.requestPayment 验签失败
  const requestWechatPay = (params: {
    timeStamp: string;
    nonceStr: string;
    package: string;
    signType: 'MD5';
    paySign: string;
  }) =>
    new Promise<void>((resolve, reject) => {
      Taro.requestPayment({
        timeStamp: params.timeStamp,
        nonceStr: params.nonceStr,
        package: params.package,
        signType: params.signType,
        paySign: params.paySign,
        success: () => resolve(),
        fail: (err: any) => {
          const msg = err?.errMsg || '';
          // 用户主动取消不算异常，单独提示
          if (msg.includes('cancel')) {
            reject(new Error('已取消支付'));
          } else {
            reject(new Error('支付失败，请重试'));
          }
        },
      });
    });

  if (loading) {
    return (
      <View className="page">
        <PageHeader title="订单支付" fallbackUrl="/pages/home/index" fallbackIsTab />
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
        <PageHeader title="订单支付" fallbackUrl="/pages/home/index" fallbackIsTab />
        <View className="empty-state">
          <View className="empty-state-icon"><Image src={orderIcon} className="empty-state-img" mode="aspectFit" /></View>
          <Text className="empty-state-title">订单不存在</Text>
          <Button className="btn btn-outline btn-sm" style={{ marginTop: 16 }} onClick={() => goPage('/pages/order/list')}>返回订单列表</Button>
        </View>
      </View>
    );
  }

  return (
    <View className="page">
      <PageHeader title="订单支付" fallbackUrl="/pages/home/index" fallbackIsTab />

      <View className="card" style={{ textAlign: 'center', background: 'var(--color-primary)', color: '#fff' }}>
        <View style={{ fontSize: 14, opacity: 0.9 }}><Text>支付金额</Text></View>
        <View style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}><Text>¥{order.finalAmount}</Text></View>
        <View style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}><Text>订单号：{order.orderNo}</Text></View>
      </View>

      <View className="card">
        <Text className="card-section-title">商品信息</Text>
        {order.items?.map((item, i) => (
          <View key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--color-border-subtle)' }}>
            <View>
              <View style={{ fontSize: 13 }}><Text>{item.productName}</Text></View>
              <View style={{ fontSize: 11, color: 'var(--color-text-muted)' }}><Text>{item.skuColor}/{item.skuSize} ×{item.quantity}</Text></View>
            </View>
            <Text style={{ fontSize: 13, color: 'var(--color-primary)' }}>¥{item.unitPrice * item.quantity}</Text>
          </View>
        ))}
      </View>

      <View className="card">
        <Text className="card-section-title">选择支付方式</Text>
        {PAY_METHODS.map((method) => (
          <View
            key={method.value}
            onClick={() => setPayMethod(method.value)}
            style={{
              display: 'flex', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--color-border-subtle)',
              gap: 12,
            }}
          >
            <Image src={method.icon} style={{ width: 24, height: 24 }} mode="aspectFit" />
            <Text style={{ flex: 1, fontSize: 14 }}>{method.label}</Text>
            <View style={{
              width: 20, height: 20, borderRadius: '50%', border: payMethod === method.value ? '6px solid var(--color-primary)' : '2px solid var(--color-border-subtle)',
              transition: 'border 0.2s',
            }} />
          </View>
        ))}
      </View>

      <Button
        className="btn btn-primary"
        style={{ width: 'calc(100% - var(--space-8))', margin: '0 var(--space-4)' }}
        onClick={handlePay}
        disabled={paying}
      >
        {paying ? '支付中...' : `确认支付 ¥${order.finalAmount}`}
      </Button>

      {/* Toast */}
      {toast && (
        <View className="toast-inline">
          <Text>{toast}</Text>
        </View>
      )}
    </View>
  );
}