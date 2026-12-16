import { View, Text, Input, Button, Picker, Textarea, Image } from '@tarojs/components';
import { useState } from 'react';
import Taro from '@tarojs/taro';
import { orderService } from '../../services/order.service';
import { RefundType } from '../../types/shared';
import bulbIcon from '../../assets/icons/bulb.svg';
import PageHeader from '../../components/PageHeader';

const REFUND_TYPES = [
  { label: '仅退款', value: RefundType.REFUND_ONLY, desc: '未收到货或已收到货，只需退款' },
  { label: '退货退款', value: RefundType.RETURN_REFUND, desc: '已收到货，需要退货并退款' },
];

const REFUND_REASONS = [
  '不想要了',
  '商品与描述不符',
  '质量问题',
  '发错货/漏发',
  '物流太慢',
  '其他原因',
];

export default function RefundPage() {
  const router = Taro.useRouter();
  const id = router.params.id;
  const orderId = Number(id);

  const [refundType, setRefundType] = useState<string>(RefundType.REFUND_ONLY);
  const [reason, setReason] = useState('');
  const [reasonIndex, setReasonIndex] = useState(0);
  const [customReason, setCustomReason] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const handleReasonChange = (e: any) => {
    const idx = Number(e.detail.value);
    setReasonIndex(idx);
    setReason(idx === 0 ? '' : REFUND_REASONS[idx - 1]);
  };

  const handleSubmit = async () => {
    // 路由参数缺失或非法时直接拦截，避免 NaN id 打到服务端
    if (!id || Number.isNaN(orderId)) {
      showToast('订单参数无效');
      Taro.navigateBack();
      return;
    }
    const finalReason = reason === '其他原因' ? customReason : reason;
    if (!finalReason.trim()) {
      showToast('请选择退款原因');
      return;
    }
    if (reason === '其他原因' && !customReason.trim()) {
      showToast('请输入退款原因');
      return;
    }

    setSubmitting(true);
    try {
      await orderService.applyRefund(orderId, {
        type: refundType as any,
        reason: finalReason,
      });
      showToast('售后申请已提交');
      setTimeout(() => Taro.navigateTo({ url: '/pages/order/detail?id=' + orderId }), 1500);
    } catch (err: any) {
      showToast(err?.message || '提交失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const reasonSelectorRange = ['请选择退款原因', ...REFUND_REASONS];

  return (
    <View className="page">
      <PageHeader title="申请售后" fallbackUrl="/pages/home/index" fallbackIsTab />

      <View className="card">
        <Text className="card-section-title">退款类型</Text>
        {REFUND_TYPES.map((t) => (
          <View
            key={t.value}
            onClick={() => setRefundType(t.value)}
            style={{
              display: 'flex', alignItems: 'center', padding: '12px', marginBottom: 8,
              borderRadius: 8,
              border: refundType === t.value ? '2px solid var(--color-primary)' : '2px solid var(--color-border-subtle)',
              background: refundType === t.value ? 'var(--color-primary-subtle)' : 'var(--color-surface)',
            }}
          >
            <View style={{
              width: 20, height: 20, borderRadius: '50%', marginRight: 12, flexShrink: 0,
              border: refundType === t.value ? '6px solid var(--color-primary)' : '2px solid var(--color-border-subtle)',
            }} />
            <View>
              <View style={{ fontSize: 14, fontWeight: 500 }}><Text>{t.label}</Text></View>
              <View style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}><Text>{t.desc}</Text></View>
            </View>
          </View>
        ))}
      </View>

      <View className="card">
        <Text className="card-section-title">退款原因</Text>
        <Picker mode='selector' range={reasonSelectorRange} value={reasonIndex} onChange={handleReasonChange}>
          <View className="form-input" style={{ display: 'flex', alignItems: 'center', marginBottom: reason === '其他原因' ? 12 : 0 }}>
            <Text>{reasonIndex === 0 ? '请选择退款原因' : reasonSelectorRange[reasonIndex]}</Text>
          </View>
        </Picker>
        {reason === '其他原因' && (
          <Input
            className="form-input"
            placeholder="请输入退款原因"
            value={customReason}
            onInput={(e: any) => setCustomReason(e.detail.value)}
            style={{ marginTop: 12 }}
          />
        )}
      </View>

      <View className="card">
        <Text className="card-section-title">退款说明（选填）</Text>
        <Textarea
          className="form-input"
          placeholder="请描述退款详情，有助于我们更快处理..."
          value={description}
          onInput={(e: any) => setDescription(e.detail.value)}
          style={{ height: 100 }}
        />
      </View>

      <View style={{ margin: '0 var(--space-4) var(--space-3)' }}>
        <View style={{ padding: '12px', background: '#FFF3E2', borderRadius: 8, fontSize: 12, color: '#C25E1E' }}>
          <Text><Image src={bulbIcon} className="icon-inline" mode="aspectFit" /> 提交售后申请后，我们将在1-3个工作日内审核处理。审核通过后退款将原路返回。</Text>
        </View>
      </View>

      <Button
        className="btn btn-primary"
        style={{ width: 'calc(100% - var(--space-8))', margin: '0 var(--space-4)' }}
        onClick={handleSubmit}
        disabled={submitting}
      >
        {submitting ? '提交中...' : '提交申请'}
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