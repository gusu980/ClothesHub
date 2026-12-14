import { useState, useEffect, useCallback } from 'react'
import { View, Text, Button, Input, Picker, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { posService } from '../../services/pos.service'
import type { IPOSScanResult, IPOSOrder } from '../../types/shared'
import cartIcon from '../../assets/icons/cart.svg'
import orderIcon from '../../assets/icons/order.svg'
import PageHeader from '../../components/PageHeader';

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
  const [payMethodIndex, setPayMethodIndex] = useState(0)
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
      const orderData = res?.data?.list || res?.data
      setOrders(Array.isArray(orderData) ? orderData : [])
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

  /**
   * 摄像头扫码号码牌
   * 扫到码后自动查询；无摄像头/用户取消时保留手输兜底，不阻断收银流程
   */
  const handleScanCode = async () => {
    try {
      const res: any = await Taro.scanCode({
        scanType: ['qrCode', 'barCode'],
        success: async (r: any) => {
          const code = (r?.result || '').trim()
          if (!code) return
          setScanLoading(true)
          setError('')
          try {
            const r2 = await posService.scan({ plateCode: code })
            setScanResult(r2.data)
          } catch (err: any) {
            setScanResult(null)
            setError(err.message || '未找到号码牌')
          } finally {
            setScanLoading(false)
          }
        },
      })
      void res
    } catch (err: any) {
      const msg = err?.errMsg || err?.message || ''
      if (msg.includes('cancel')) return
      // 无摄像头权限等场景：提示改用手输
      Taro.showToast({ title: '扫码不可用，请手动输入牌号', icon: 'none' })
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
        price: Number(sku?.price) || Number(product.price),
        quantity: 1,
      }])
    }
    Taro.showToast({ title: '已加入购物车', icon: 'success' })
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
      Taro.showToast({ title: '收银成功！', icon: 'success' })
    } catch (err: any) {
      setError(err.message || '收银失败')
    } finally {
      setCheckingOut(false)
    }
  }

  const handleRefund = async (orderId: number) => {
    const res = await Taro.showModal({
      title: '确认退款',
      content: '确认退款该订单？此操作不可撤销',
      confirmColor: '#ff4d4f',
    })
    if (!res.confirm) return
    try {
      await posService.refund(orderId)
      Taro.showToast({ title: '退款成功', icon: 'success' })
      loadOrders()
    } catch (err: any) {
      Taro.showToast({ title: err.message || '退款失败', icon: 'none' })
    }
  }

  return (
    <View className="dashboard-container">
      <PageHeader title="扫号码牌收银" fallbackUrl="/pages/dashboard/index" fallbackIsTab />

      <View className="flex-row" style={{ marginBottom: 20, flexWrap: 'wrap' }}>
        {[{ k: 'scan', l: '扫码' }, { k: 'cart', l: `购物车(${cart.length})` }, { k: 'history', l: '记录' }].map(t => (
          <Text key={t.k} className={`tag ${tab === t.k ? 'tag-blue' : 'tag-gray'}`} onClick={() => setTab(t.k as any)}>{t.l}</Text>
        ))}
      </View>

      {error && !showPayModal && <View className="error-card" style={{ marginBottom: 16 }}><Text>{error}</Text></View>}

      {tab === 'scan' && (
        <>
          <View className="card">
            <View className="form-item">
              <Text className="form-label">扫描/输入号码牌编码</Text>
              <View className="flex-row">
                <Input className="input" style={{ flex: 1 }} value={scanInput} onInput={e => setScanInput(e.detail.value)} placeholder="输入或扫描号码牌编码" />
                <Button className="btn btn-primary" onClick={handleScan} disabled={scanLoading}>{scanLoading ? '查询中...' : '查询'}</Button>
                {/* 摄像头扫码（无摄像头或取消时仍可手输） */}
                <Button className="btn btn-default" style={{ marginLeft: 8 }} onClick={handleScanCode} disabled={scanLoading}>扫码</Button>
              </View>
            </View>
          </View>
          {scanResult && scanResult.plate.status === 0 && (
            <View className="card">
              <Text style={{ fontSize: 16, marginBottom: 8, fontWeight: '600', color: '#1a1a2e' }}>{scanResult.product.name}</Text>
              {scanResult.product.skus?.find(s => s.id === scanResult.plate.skuId) && (
                <Text style={{ fontSize: 13, color: '#666' }}>颜色：{scanResult.product.skus.find(s => s.id === scanResult.plate.skuId)?.color} · 尺码：{scanResult.product.skus.find(s => s.id === scanResult.plate.skuId)?.size}</Text>
              )}
              <Text style={{ fontSize: 12, color: '#999', marginTop: 4 }}>编码：{scanResult.plate.plateCode}</Text>
              <View className="flex-row" style={{ marginTop: 16 }}>
                <Button className="btn btn-primary" onClick={handleAddToCart}>加入购物车</Button>
                <Button className="btn btn-default" onClick={() => setScanResult(null)}>取消</Button>
              </View>
            </View>
          )}
          {scanResult && scanResult.plate.status !== 0 && (
            <View className="card">
              <Text style={{ color: '#ff4d4f', fontSize: 14 }}>该号码牌状态异常：{['可用', '已售', '已退'][scanResult.plate.status]}</Text>
            </View>
          )}
        </>
      )}

      {tab === 'cart' && (
        <>
          {cart.length === 0 ? (
            <View className="empty">
              <Image className="icon" src={cartIcon} mode="aspectFit" />
              <Text>购物车为空</Text>
              <Text style={{ fontSize: 12, marginTop: 8 }}>请先扫描号码牌添加商品</Text>
            </View>
          ) : (
            <>
              {cart.map((item, i) => (
                <View key={i} className="card" style={{ marginBottom: 12 }}>
                  <View className="flex-between">
                    <View>
                      <Text style={{ fontSize: 15, fontWeight: '500', color: '#1a1a2e' }}>{item.productName}</Text>
                      <Text style={{ fontSize: 12, color: '#999', marginTop: 4 }}>{item.skuColor}/{item.skuSize} ×{item.quantity}</Text>
                    </View>
                    <View style={{ textAlign: 'right' }}>
                      <Text style={{ fontSize: 16, color: '#ff4d4f', fontWeight: '600' }}>¥{item.price * item.quantity}</Text>
                      <Button className="btn btn-small btn-danger" style={{ marginTop: 8 }} onClick={() => removeFromCart(i)}>移除</Button>
                    </View>
                  </View>
                </View>
              ))}
              <View className="card">
                <View className="flex-between">
                  <Text style={{ fontSize: 18, fontWeight: '700', color: '#1a1a2e' }}>合计</Text>
                  <Text style={{ fontSize: 20, fontWeight: '700', color: '#ff4d4f' }}>¥{cartTotal}</Text>
                </View>
              </View>
              <Button className="btn btn-primary" style={{ width: '100%', height: 48 }} onClick={() => setShowPayModal(true)}>结算收银</Button>
            </>
          )}
        </>
      )}

      {tab === 'history' && (
        <>
          {loading ? (
            <View className="loading-container"><Text>加载中...</Text></View>
          ) : (
            <>
              {orders.map(o => (
                <View key={o.id} className="card" style={{ marginBottom: 12 }}>
                  <View className="flex-between">
                    <Text style={{ fontSize: 13, color: '#999' }}>{o.orderNo}</Text>
                    <Text className={`tag ${o.payStatus === 1 ? 'tag-green' : o.payStatus === 2 ? 'tag-red' : 'tag-gray'}`}>
                      {o.payStatus === 1 ? '已支付' : o.payStatus === 2 ? '已退款' : '待支付'}
                    </Text>
                  </View>
                  {o.items?.map((it, i) => (
                    <Text key={i} style={{ fontSize: 13, color: '#1a1a2e', marginTop: 6 }}>{it.productName} · {it.skuColor}/{it.skuSize} ×{it.quantity}</Text>
                  ))}
                  <View className="flex-between" style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #f0f0f5' }}>
                    <Text style={{ fontSize: 16, fontWeight: '600', color: '#1a1a2e' }}>¥{o.finalAmount}</Text>
                    <Text style={{ fontSize: 12, color: '#999' }}>{o.payMethod}</Text>
                  </View>
                  {o.payStatus === 1 && <Button className="btn btn-small btn-danger" style={{ marginTop: 12 }} onClick={() => handleRefund(o.id)}>退款</Button>}
                </View>
              ))}
              {orders.length === 0 && <View className="empty"><Image className="icon" src={orderIcon} mode="aspectFit" /><Text>暂无收银记录</Text></View>}
            </>
          )}
        </>
      )}

      {showPayModal && (
        <View className="modal-overlay" onClick={() => setShowPayModal(false)}>
          <View className="modal-sheet" onClick={e => e.stopPropagation()}>
            <Text style={{ fontSize: 18, marginBottom: 24, textAlign: 'center', fontWeight: '600', color: '#1a1a2e' }}>收银结算</Text>
            <Text style={{ textAlign: 'center', fontSize: 36, fontWeight: '700', color: '#ff4d4f', marginBottom: 24 }}>¥{cartTotal - discount}</Text>

            <View className="form-item">
              <Text className="form-label">支付方式</Text>
              <Picker
                mode="selector"
                range={['现金', '微信支付', '支付宝']}
                value={payMethodIndex}
                onChange={e => {
                  const idx = Number(e.detail.value)
                  setPayMethodIndex(idx)
                  setPayMethod(['cash', 'wechat', 'alipay'][idx])
                }}
              >
                <View className="input picker-input">
                  <Text>{['现金', '微信支付', '支付宝'][payMethodIndex]}</Text>
                </View>
              </Picker>
            </View>

            <View className="form-item">
              <Text className="form-label">优惠金额</Text>
              <Input className="input" type="digit" value={discount || ''} onInput={e => setDiscount(Number(e.detail.value))} placeholder="抹零/折扣金额" />
            </View>

            {error && <View className="error-card" style={{ marginBottom: 16 }}><Text>{error}</Text></View>}

            <Button className="btn btn-primary" style={{ width: '100%', marginTop: 8, height: 48 }} onClick={handleCheckout} disabled={checkingOut}>
              {checkingOut ? '结算中...' : `确认收款 ¥${cartTotal - discount}`}
            </Button>
          </View>
        </View>
      )}
    </View>
  )
}
