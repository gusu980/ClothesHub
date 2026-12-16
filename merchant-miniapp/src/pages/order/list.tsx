import { useState, useEffect, useCallback } from 'react'
import { View, Text, Button, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { orderService } from '../../services/order.service'
import type { IOrder } from '../../types/shared'
import orderIcon from '../../assets/icons/order.svg'
import PageHeader from '../../components/PageHeader';

const statusMap: Record<string, string> = { pending: '待支付', paid: '已支付', shipped: '已发货', completed: '已完成', received: '已完成', refunding: '退款中', refunded: '已退款', closed: '已关闭', cancelled: '已取消' }
const statusColor: Record<string, string> = { pending: 'tag-warning', paid: 'tag-info', shipped: 'tag-success' }

export default function OrderListPage() {
  const [status, setStatus] = useState('')
  const [orders, setOrders] = useState<IOrder[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await orderService.getList({
        status: status || undefined,
        page: 1,
        pageSize: 20,
      })
      const orderList = res?.data?.list
      setOrders(Array.isArray(orderList) ? orderList : [])
      setTotal(res?.data?.total || 0)
    } catch (err: any) {
      setError(err.message || '加载订单失败')
    } finally {
      setLoading(false)
    }
  }, [status])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  const handleShip = (id: number) => {
    // 弹出输入框让商家填写物流单号。
    // 微信基础库 2.17.1+ 的 showModal 支持 editable: true（可输入），
    // 但 @tarojs/taro 4.x 的 Option 类型尚未收录 editable/placeholderText/content，故做局部类型断言。
    const option = {
      title: '确认发货',
      editable: true,
      placeholderText: '请输入物流单号（可留空手动发货）',
      success: async (res: { confirm: boolean; content?: string }) => {
        if (!res.confirm) return
        const shipNo = (res.content || '').trim()
        try {
          // 未填单号时按「手动发货」处理，记录明确的占位文案便于后续区分真实物流
          await orderService.ship(id, {
            shipNo: shipNo || 'manual',
            shipCompany: shipNo ? '其他物流' : '手动发货（无物流单号）',
          })
          Taro.showToast({ title: '发货成功', icon: 'success' })
          loadOrders()
        } catch (err: any) {
          Taro.showToast({ title: err.message || '发货失败', icon: 'none' })
        }
      },
    }
    Taro.showModal(option as any)
  }

  return (
    <View className="mp-page">
      {/* 页面标题 */}
      <PageHeader title="订单管理" subtitle={`共 ${total} 个订单`} showBack={false} />

      {/* 状态筛选 */}
      <View className="flex-row flex-wrap gap-3 mb-4">
        {[{ v: '', l: '全部' }, { v: 'pending', l: '待支付' }, { v: 'paid', l: '已支付' }, { v: 'shipped', l: '已发货' }].map(s => (
          <Text
            key={s.v}
            className={`tag ${status === s.v ? 'tag-info' : 'tag-neutral'}`}
            onClick={() => setStatus(s.v)}
          >
            {s.l}
          </Text>
        ))}
      </View>

      {/* 错误提示 */}
      {error && <View className="error-card mb-4"><Text>{error}</Text></View>}

      {/* 订单列表 */}
      {loading ? (
        <View className="loading-container"><Text>加载中...</Text></View>
      ) : (
        <View>
          {orders.map(o => (
            <View key={o.id} className="card" onClick={() => Taro.navigateTo({ url: '/pages/order/detail?id=' + o.id })}>
              {/* 订单头部 */}
              <View className="flex-between mb-3">
                <Text className="list-item-meta">{o.orderNo}</Text>
                <Text className={`tag ${statusColor[o.status] || 'tag-neutral'}`}>{statusMap[o.status] || o.status}</Text>
              </View>

              {/* 商品信息 */}
              {o.items && o.items.map((it, i) => (
                <View key={i} className="mb-2">
                  <Text className="list-item-title">{it.productName}</Text>
                  <Text className="list-item-desc">{it.skuColor}/{it.skuSize} ×{it.quantity}</Text>
                </View>
              ))}

              {/* 金额和时间 */}
              <View className="flex-between mt-3" style={{ paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
                <Text style={{ fontSize: 18, fontWeight: 700, color: 'var(--danger)' }}>¥{o.finalAmount}</Text>
                <Text className="list-item-meta">{o.createdAt ? new Date(o.createdAt).toLocaleDateString() : ''}</Text>
              </View>

              {/* 发货按钮 */}
              {o.status === 'paid' && (
                <View className="mt-3" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button className="btn btn-outline btn-sm" onClick={e => { e.stopPropagation(); handleShip(o.id); }}>
                    确认发货
                  </Button>
                </View>
              )}
            </View>
          ))}
          {orders.length === 0 && (
            <View className="empty-state">
              <Image className="empty-icon" src={orderIcon} mode="aspectFit" />
              <Text className="empty-title">暂无订单</Text>
              <Text className="empty-desc">还没有收到任何订单</Text>
            </View>
          )}
        </View>
      )}
    </View>
  )
}
