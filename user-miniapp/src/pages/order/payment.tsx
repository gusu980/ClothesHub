import { View, Text, Button, Image } from '@tarojs/components';
import { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { safeBack } from '../../utils/nav';
import { orderService } from '../../services/order.service';
import type { IOrder } from '../../types/shared';
import { PayMethod } from '../../types/shared';
import { goPage } from '../../utils/tabNav';
import clockIcon from '../../assets/icons/clock.svg';
import orderIcon from '../../assets/icons/order.svg';
import payWechatIcon from '../../assets/icons/pay-wechat.svg';
import arrowLeftIcon from '../../assets/icons/arrow-left.svg';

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
    return <View className="empty"><View className="icon"><Image src={clockIcon} className="icon-img" mode="aspectFit" /></View><Text>加载中...</Text></View>;
  }

  if (!order) {
    return (
      <View className="empty">
        <View className="icon"><Image src={orderIcon} className="icon-img" mode="aspectFit" /></View>
        <Text>订单不存在</Text>
        <Button className="btn btn-outline btn-small" style={{ marginTop: 12 }} onClick={() => goPage('/pages/order/list')}>返回订单列表</Button>
      </View>
    );
  }

  return (
    <View>
      <View style={{ paddingTop: 'env(safe-area-inset-top)', padding: '12px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #f0f0f0' }}>
        <Button className="btn btn-outline btn-small" onClick={() => safeBack('/pages/home/index')}><Image src={arrowLeftIcon} style={{ width: 18, height: 18 }} mode="aspectFit" /></Button>
        <Text style={{ flex: 1, fontSize: 16, fontWeight: 600 }}>订单支付</Text>
      </View>

      <View style={{ padding: '24px 12px', textAlign: 'center', background: 'var(--brand, #FF5470)', color: '#fff', margin: '0 0 12px' }}>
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
            <Image src={method.icon} style={{ width: 24, height: 24 }} mode="aspectFit" />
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
