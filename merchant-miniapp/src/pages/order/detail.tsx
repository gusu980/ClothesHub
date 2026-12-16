import { useState, useEffect } from 'react'
import { View, Text, Button, Image } from '@tarojs/components'
import { useRouter } from '@tarojs/taro'
import { safeBack } from '../../utils/nav';
import { orderService } from '../../services/order.service'
import type { IOrder } from '../../types/shared'
import emptyBoxIcon from '../../assets/icons/empty-box.svg'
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
    return <View className="loading-container"><Text>加载中...</Text></View>
  }

  if (error || !order) {
    return (
      <View className="empty">
        <View className="icon"><Image className="icon-img" src={emptyBoxIcon} mode="aspectFit" /></View>
        <Text>{error || '订单不存在'}</Text>
        <Button className="btn btn-secondary" style={{ marginTop: 12 }} onClick={() => safeBack('/pages/dashboard/index')}>返回</Button>
      </View>
    )
  }

  const o = order

  return (
    <View className="mp-page">
      <PageHeader title="订单详情" fallbackUrl="/pages/order/list" fallbackIsTab />
      <View className="card">
        <View className="flex-between">
          <Text className="list-item-title">{o.orderNo}</Text>
          <Text className="tag tag-info">{statusMap[o.status] || o.status}</Text>
        </View>
      </View>
      <View className="card">
        <View className="card-header">
          <Text className="card-title">商品信息</Text>
        </View>
        {o.items && o.items.map((it, i) => (
          <View key={i} className="data-row">
            <Text className="data-row-label">{it.productName} · {it.skuColor}/{it.skuSize} ×{it.quantity}</Text>
            <Text className="data-row-value price">¥{it.unitPrice}</Text>
          </View>
        ))}
        <View className="flex-between" style={{ marginTop: 12, fontSize: 15 }}>
          <Text>实付金额</Text>
          <Text style={{ color: 'var(--danger)', fontWeight: 700 }}>¥{o.finalAmount}</Text>
        </View>
      </View>
      {o.addressSnapshot && (
        <View className="card">
          <View className="card-header">
            <Text className="card-title">收货信息</Text>
          </View>
          <Text className="list-item-desc">{o.addressSnapshot.name} · {o.addressSnapshot.phone}</Text>
          <Text className="list-item-meta">{o.addressSnapshot.province}{o.addressSnapshot.city}{o.addressSnapshot.district}{o.addressSnapshot.detail}</Text>
        </View>
      )}
      <View className="card">
        <Text className="list-item-meta">下单时间：{o.createdAt ? new Date(o.createdAt).toLocaleString() : '-'}</Text>
      </View>
    </View>
  )
}
