import { View, Text, Image } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { couponService } from '../../services/coupon.service';
import type { IUserCoupon } from '../../types/shared';
import ticketIcon from '../../assets/icons/ticket.svg';
import PageHeader from '../../components/PageHeader';

export default function CouponPage() {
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
    return status === 0 ? 'tag-primary' : 'tag-outline';
  };

  if (loading) {
    return (
      <View className="page">
        <PageHeader title="优惠券" fallbackUrl="/pages/profile/index" fallbackIsTab />
        <View className="loading-state">
          <View className="loading-spinner" />
          <Text className="loading-text">加载中...</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="page">
      <PageHeader
        title="优惠券"
        fallbackUrl="/pages/profile/index"
        fallbackIsTab
      />
      {coupons.length === 0 ? (
        <View className="empty-state">
          <View className="empty-state-icon"><Image src={ticketIcon} className="empty-state-img" mode="aspectFit" /></View>
          <Text className="empty-state-title">暂无优惠券</Text>
          <Text className="empty-state-desc">留意活动，好券不定时掉落</Text>
        </View>
      ) : (
        coupons.map(c => (
          <View key={c.id} className="card">
            <View className="flex-row">
              <View style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-primary)' }}><Text>¥{c.coupon?.value || 0}</Text></View>
              <View>
                <View style={{ fontSize: 14 }}><Text>{c.coupon?.name || '优惠券'}</Text></View>
                <View style={{ fontSize: 11, color: 'var(--color-text-muted)' }}><Text>满{c.coupon?.minAmount || 0}元可用</Text></View>
              </View>
            </View>
            <Text className={`tag ${getStatusClass(c.status)}`}>{getStatusLabel(c.status)}</Text>
          </View>
        ))
      )}
    </View>
  );
}
