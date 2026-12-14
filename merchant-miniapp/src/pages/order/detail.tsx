import { useState, useEffect } from 'react'
import { View, Text, Button, Image } from '@tarojs/components'
import { useRouter } from '@tarojs/taro'
import { safeBack } from '../../utils/nav';
import { orderService } from '../../services/order.service'
import type { IOrder } from '../../types/shared'
import searchIcon from '../../assets/icons/search.svg'
import PageHeader from '../../components/PageHeader';
import { useShare } from '../../utils/share';

const statusMap: Record<string, string> = { pending: '待支付', paid: '已支付', shipped: '已发货', completed: '已完成', received: '已完成', refunding: '退款中', refunded: '已退款', closed: '已关闭', cancelled: '已取消' }

export default function OrderDetailPage() {
  const router = useRouter()
  const id = router.params.id
  const [order, setOrder] = useState<IOrder | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  /** 分享订单（商家把订单详情发给客户） */
  useShare(() => ({
    title: order ? `订单 ${order.orderNo}` : 'ClothesHub 订单',
    path: `/pages/order/detail?id=${id}`,
    query: `id=${id}`,
  }))

  useEffect(() => {
    if (id) loadOrder(Number(id))
  }, [id])

  const loadOrder = async (orderId: number) => {
    setLoading(true)
    setError('')
    try {
      const res = await orderService.getDetail(orderId)
      setOrder(res.data)
    } catch (err: any) {
      setError(err.message || '加载订单失败')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <View style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</View>
  }

  if (error || !order) {
    return (
      <View className="empty">
        <Image className="icon" src={searchIcon} mode="aspectFit" /><Text>{error || '订单不存在'}</Text>
        <Button className="btn btn-default" style={{ marginTop: 12 }} onClick={() => safeBack('/pages/dashboard/index')}>返回</Button>
      </View>
    )
  }

  const o = order

  return (
    <View>
      <PageHeader title="订单详情" fallbackUrl="/pages/order/list" fallbackIsTab />
      <View className="card">
        <View className="flex-between">
          <Text style={{ fontSize: 15, color: '#333', fontWeight: 'bold' }}>{o.orderNo}</Text>
          <Text className="tag tag-blue">{statusMap[o.status] || o.status}</Text>
        </View>
      </View>
      <View className="card">
        <View className="card-header">
          <Text style={{ fontSize: 15, color: '#333', fontWeight: 'bold' }}>商品信息</Text>
        </View>
        {o.items && o.items.map((it, i) => (
          <View key={i} className="flex-between" style={{ padding: '8px 0', borderBottom: '1px solid #f5f5f5' }}>
            <Text style={{ fontSize: 13 }}>{it.productName} · {it.skuColor}/{it.skuSize} ×{it.quantity}</Text>
            <Text style={{ fontSize: 13, color: '#ff4d4f' }}>¥{it.unitPrice}</Text>
          </View>
        ))}
        <View className="flex-between" style={{ marginTop: 12, fontSize: 15 }}>
          <Text>实付金额</Text>
          <Text style={{ color: '#ff4d4f', fontWeight: '700' }}>¥{o.finalAmount}</Text>
        </View>
      </View>
      {o.addressSnapshot && (
        <View className="card">
          <View className="card-header">
            <Text style={{ fontSize: 15, color: '#333', fontWeight: 'bold' }}>收货信息</Text>
          </View>
          <Text style={{ fontSize: 13 }}>{o.addressSnapshot.name} · {o.addressSnapshot.phone}</Text>
          <Text style={{ fontSize: 13, color: '#999', marginTop: 4 }}>{o.addressSnapshot.province}{o.addressSnapshot.city}{o.addressSnapshot.district}{o.addressSnapshot.detail}</Text>
        </View>
      )}
      <View className="card">
        <Text style={{ fontSize: 12, color: '#999' }}>下单时间：{o.createdAt ? new Date(o.createdAt).toLocaleString() : '-'}</Text>
      </View>
    </View>
  )
}
