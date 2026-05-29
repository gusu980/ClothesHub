import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { orderService } from '../../services/order.service';
import { RefundType } from '@clotheshub/shared';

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
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const orderId = Number(id);

  const [refundType, setRefundType] = useState<string>(RefundType.REFUND_ONLY);
  const [reason, setReason] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const handleSubmit = async () => {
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
      setTimeout(() => navigate(`/orders/${orderId}`), 1500);
    } catch (err: any) {
      showToast(err?.message || '提交失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* 顶部导航 */}
      <div style={{ padding: '12px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #f0f0f0' }}>
        <button className="btn btn-outline btn-small" onClick={() => navigate(-1)}>←</button>
        <span style={{ flex: 1, fontSize: 16, fontWeight: 600 }}>申请售后</span>
      </div>

      {/* 退款类型 */}
      <div className="card">
        <h3 style={{ fontSize: 14, marginBottom: 12 }}>退款类型</h3>
        {REFUND_TYPES.map((t) => (
          <div
            key={t.value}
            onClick={() => setRefundType(t.value)}
            style={{
              display: 'flex', alignItems: 'center', padding: '12px', marginBottom: 8,
              borderRadius: 8, cursor: 'pointer',
              border: refundType === t.value ? '2px solid #ff4d8f' : '2px solid #eee',
              background: refundType === t.value ? '#fff0f5' : '#fff',
            }}
          >
            <div style={{
              width: 20, height: 20, borderRadius: '50%', marginRight: 12, flexShrink: 0,
              border: refundType === t.value ? '6px solid #ff4d8f' : '2px solid #ddd',
            }} />
            <div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{t.label}</div>
              <div style={{ fontSize: 12, color: '#999', marginTop: 2 }}>{t.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* 退款原因 */}
      <div className="card">
        <h3 style={{ fontSize: 14, marginBottom: 12 }}>退款原因</h3>
        <select
          className="input"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          style={{ marginBottom: reason === '其他原因' ? 12 : 0 }}
        >
          <option value="">请选择退款原因</option>
          {REFUND_REASONS.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
        {reason === '其他原因' && (
          <input
            className="input"
            placeholder="请输入退款原因"
            value={customReason}
            onChange={(e) => setCustomReason(e.target.value)}
            style={{ marginTop: 12 }}
          />
        )}
      </div>

      {/* 退款说明 */}
      <div className="card">
        <h3 style={{ fontSize: 14, marginBottom: 12 }}>退款说明（选填）</h3>
        <textarea
          className="input"
          rows={4}
          placeholder="请描述退款详情，有助于我们更快处理..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{ height: 100, resize: 'none' }}
        />
      </div>

      {/* 温馨提示 */}
      <div style={{ padding: '0 12px', marginBottom: 12 }}>
        <div style={{ padding: '12px', background: '#fffbe6', borderRadius: 8, fontSize: 12, color: '#ad6800' }}>
          💡 提交售后申请后，我们将在1-3个工作日内审核处理。审核通过后退款将原路返回。
        </div>
      </div>

      {/* 提交按钮 */}
      <div style={{ padding: '0 12px' }}>
        <button
          className="btn btn-primary"
          onClick={handleSubmit}
          disabled={submitting}
          style={{ opacity: submitting ? 0.7 : 1 }}
        >
          {submitting ? '提交中...' : '提交申请'}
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
