import { useState, useEffect, useCallback } from 'react'
import { View, Text, Button, Input } from '@tarojs/components'
import { posService } from '../../services/pos.service'
import type { IPOSScanResult, IPOSOrder } from '@clotheshub/shared'

interface CartItem {
  plateId?: number
  productId: number
  skuId: number
  productName: string
  skuColor: string
  skuSize: string
  price: number
  quantity: number
}

export default function PosPage() {
  const [tab, setTab] = useState<'scan' | 'cart' | 'history'>('scan')
  const [scanInput, setScanInput] = useState('')
  const [scanResult, setScanResult] = useState<IPOSScanResult | null>(null)
  const [scanLoading, setScanLoading] = useState(false)
  const [cart, setCart] = useState<CartItem[]>([])
  const [showPayModal, setShowPayModal] = useState(false)
  const [payMethod, setPayMethod] = useState('cash')
  const [discount, setDiscount] = useState(0)
  const [orders, setOrders] = useState<IPOSOrder[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [checkingOut, setCheckingOut] = useState(false)

  const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0)

  const loadOrders = useCallback(async () => {
    if (tab !== 'history') return
    setLoading(true)
    try {
      const res = await posService.getOrders({ page: 1, pageSize: 50 })
      setOrders(res.data || [])
    } catch (err: any) {
      setError(err.message || '加载订单失败')
    } finally {
      setLoading(false)
    }
  }, [tab])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  const handleScan = async () => {
    if (!scanInput.trim()) return
    setScanLoading(true)
    setError('')
    try {
      const res = await posService.scan({ plateCode: scanInput.trim() })
      setScanResult(res.data)
    } catch (err: any) {
      setScanResult(null)
      setError(err.message || '未找到号码牌')
    } finally {
      setScanLoading(false)
    }
  }

  const handleAddToCart = () => {
    if (!scanResult) return
    const plate = scanResult.plate
    const product = scanResult.product
    const existing = cart.find(i => i.plateId === plate.id)
    if (existing) {
      setCart(cart.map(i => i.plateId === plate.id ? { ...i, quantity: i.quantity + 1 } : i))
    } else {
      const sku = product.skus?.find(s => s.id === plate.skuId)
      setCart([...cart, {
        plateId: plate.id,
        productId: product.id,
        skuId: plate.skuId,
        productName: product.name,
        skuColor: sku?.color || '',
        skuSize: sku?.size || '',
        price: sku?.price || product.price,
        quantity: 1,
      }])
    }
    setScanResult(null)
    setScanInput('')
  }

  const removeFromCart = (index: number) => {
    setCart(cart.filter((_, i) => i !== index))
  }

  const handleCheckout = async () => {
    if (cart.length === 0) return
    setCheckingOut(true)
    setError('')
    try {
      await posService.checkout({
        items: cart.map(c => ({
          plateId: c.plateId,
          productId: c.productId,
          skuId: c.skuId,
          productName: c.productName,
          skuColor: c.skuColor,
          skuSize: c.skuSize,
          price: c.price,
          quantity: c.quantity,
        })),
        payMethod: payMethod as any,
        discountAmount: discount || 0,
      })
      setShowPayModal(false)
      setCart([])
      setDiscount(0)
      alert('收银成功！')
    } catch (err: any) {
      setError(err.message || '收银失败')
    } finally {
      setCheckingOut(false)
    }
  }

  const handleRefund = async (orderId: number) => {
    if (!confirm('确认退款？')) return
    try {
      await posService.refund(orderId)
      loadOrders()
    } catch (err: any) {
      alert(err.message || '退款失败')
    }
  }

  return (
    <View>
      <View className="page-header">
        <Text style={{ fontSize: 18, color: '#333', marginBottom: 2, fontWeight: 'bold' }}>扫号码牌收银</Text>
      </View>
      <View className="flex-row" style={{ marginBottom: 12 }}>
        {[{ k: 'scan', l: '扫码' }, { k: 'cart', l: `购物车(${cart.length})` }, { k: 'history', l: '记录' }].map(t => (
          <Text key={t.k} className={`tag ${tab === t.k ? 'tag-blue' : 'tag-gray'}`} style={{ cursor: 'pointer' }} onClick={() => setTab(t.k as any)}>{t.l}</Text>
        ))}
      </View>

      {error && !showPayModal && <View className="card" style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>{error}</View>}

      {tab === 'scan' && (
        <>
          <View className="card">
            <View className="form-item">
              <Text>扫描/输入号码牌编码</Text>
              <View className="flex-row">
                <Input className="input" value={scanInput} onInput={e => setScanInput(e.detail.value)} placeholder="输入或扫描号码牌编码" />
                <Button className="btn btn-primary" onClick={handleScan} disabled={scanLoading}>{scanLoading ? '查询中...' : '扫描'}</Button>
              </View>
            </View>
          </View>
          {scanResult && scanResult.plate.status === 0 && (
            <View className="card">
              <Text style={{ fontSize: 14, marginBottom: 8, fontWeight: 'bold' }}>{scanResult.product.name}</Text>
              {scanResult.product.skus?.find(s => s.id === scanResult.plate.skuId) && (
                <Text className="meta">颜色：{scanResult.product.skus.find(s => s.id === scanResult.plate.skuId)?.color} · 尺码：{scanResult.product.skus.find(s => s.id === scanResult.plate.skuId)?.size}</Text>
              )}
              <Text className="meta">编码：{scanResult.plate.plateCode}</Text>
              <View className="flex-row" style={{ marginTop: 12 }}>
                <Button className="btn btn-primary" onClick={handleAddToCart}>加入购物车</Button>
                <Button className="btn btn-default" onClick={() => setScanResult(null)}>取消</Button>
              </View>
            </View>
          )}
          {scanResult && scanResult.plate.status !== 0 && (
            <View className="card">
              <Text style={{ color: '#ff4d4f' }}>该号码牌状态异常：{['可用', '已售', '已退'][scanResult.plate.status]}</Text>
            </View>
          )}
        </>
      )}

      {tab === 'cart' && (
        <>
          {cart.length === 0 ? (
            <View className="empty">
              <Text className="icon">🛒</Text>购物车为空<br />
              <Text style={{ fontSize: 11 }}>请先扫描号码牌添加商品</Text>
            </View>
          ) : (
            <>
              {cart.map((item, i) => (
                <View key={i} className="card flex-between">
                  <View>
                    <Text style={{ fontSize: 13, fontWeight: '500' }}>{item.productName}</Text>
                    <Text style={{ fontSize: 11, color: '#999' }}>{item.skuColor}/{item.skuSize} ×{item.quantity}</Text>
                  </View>
                  <View style={{ textAlign: 'right' }}>
                    <Text style={{ fontSize: 14, color: '#ff4d4f' }}>¥{item.price * item.quantity}</Text>
                    <Button className="btn btn-small btn-danger" onClick={() => removeFromCart(i)}>移除</Button>
                  </View>
                </View>
              ))}
              <View className="card">
                <View className="flex-between" style={{ fontSize: 16, fontWeight: '700' }}>
                  <Text>合计</Text>
                  <Text style={{ color: '#ff4d4f' }}>¥{cartTotal}</Text>
                </View>
              </View>
              <Button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setShowPayModal(true)}>结算收银</Button>
            </>
          )}
        </>
      )}

      {tab === 'history' && (
        <>
          {loading ? <View style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</View> : (
            <>
              {orders.map(o => (
                <View key={o.id} className="card">
                  <View className="flex-between">
                    <Text style={{ fontSize: 12, color: '#999' }}>{o.orderNo}</Text>
                    <Text className={`tag ${o.payStatus === 1 ? 'tag-green' : o.payStatus === 2 ? 'tag-red' : 'tag-gray'}`}>
                      {o.payStatus === 1 ? '已支付' : o.payStatus === 2 ? '已退款' : '待支付'}
                    </Text>
                  </View>
                  {o.items?.map((it, i) => <Text key={i} style={{ fontSize: 12, margin: '2px 0' }}>{it.productName} · {it.skuColor}/{it.skuSize} ×{it.quantity}</Text>)}
                  <View className="flex-between" style={{ marginTop: 8 }}>
                    <Text style={{ fontSize: 14, fontWeight: '600' }}>¥{o.finalAmount}</Text>
                    <Text style={{ fontSize: 11, color: '#999' }}>{o.payMethod}</Text>
                  </View>
                  {o.payStatus === 1 && <Button className="btn btn-small btn-danger" style={{ marginTop: 8 }} onClick={() => handleRefund(o.id)}>退款</Button>}
                </View>
              ))}
              {orders.length === 0 && <View className="empty"><Text className="icon">📋</Text>暂无收银记录</View>}
            </>
          )}
        </>
      )}

      {showPayModal && (
        <View className="modal-overlay" onClick={() => setShowPayModal(false)}>
          <View className="modal-sheet" onClick={e => e.stopPropagation()}>
            <Text style={{ fontSize: 16, marginBottom: 16, textAlign: 'center', fontWeight: 'bold' }}>收银结算</Text>
            <Text style={{ textAlign: 'center', fontSize: 24, fontWeight: '700', color: '#ff4d4f', marginBottom: 16 }}>¥{cartTotal - discount}</Text>
            <View className="form-item">
              <Text>支付方式</Text>
              <select className="input" value={payMethod} onChange={e => setPayMethod(e.target.value)}>
                <option value="cash">现金</option><option value="wechat">微信支付</option><option value="alipay">支付宝</option>
              </select>
            </View>
            <View className="form-item">
              <Text>优惠金额</Text>
              <Input className="input" type="number" value={discount || ''} onInput={e => setDiscount(Number(e.detail.value))} placeholder="抹零/折扣金额" />
            </View>
            {error && <Text style={{ color: '#ff4d4f', fontSize: 12, marginBottom: 8 }}>{error}</Text>}
            <Button className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} onClick={handleCheckout} disabled={checkingOut}>
              {checkingOut ? '结算中...' : `确认收款 ¥${cartTotal - discount}`}
            </Button>
          </View>
        </View>
      )}
    </View>
  )
}
