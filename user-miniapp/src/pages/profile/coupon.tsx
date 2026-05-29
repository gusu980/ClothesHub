import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { couponService } from '../../services/coupon.service';
import type { IUserCoupon } from '@clotheshub/shared';

export default function CouponPage() {
  const navigate = useNavigate();
  const [coupons, setCoupons] = useState<IUserCoupon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const res = await couponService.getList();
        setCoupons(res.data || []);
      } catch {
        setCoupons([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCoupons();
  }, []);

  const getStatusLabel = (status: number) => {
    switch (status) {
      case 0: return '可使用';
      case 1: return '已使用';
      case 2: return '已过期';
      default: return '未知';
    }
  };

  const getStatusClass = (status: number) => {
    return status === 0 ? 'tag-pink' : 'tag-gray';
  };

  if (loading) {
    return <div className="empty"><div className="icon">⏳</div>加载中...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <button className="btn btn-outline btn-small" onClick={() => navigate('/profile')}>← 返回</button>
        <h2 style={{ marginTop: 8 }}>优惠券</h2>
      </div>
      {coupons.length === 0 ? (
        <div className="empty"><div className="icon">🎫</div>暂无优惠券</div>
      ) : (
        coupons.map(c => (
          <div key={c.id} className="card">
            <div className="flex-row">
              <div style={{ fontSize: 28, fontWeight: 700, color: '#ff4d8f' }}>¥{c.coupon?.value || 0}</div>
              <div>
                <div style={{ fontSize: 14 }}>{c.coupon?.name || '优惠券'}</div>
                <div style={{ fontSize: 11, color: '#999' }}>满{c.coupon?.minAmount || 0}元可用</div>
              </div>
            </div>
            <span className={`tag ${getStatusClass(c.status)}`}>{getStatusLabel(c.status)}</span>
          </div>
        ))
      )}
    </div>
  );
}
