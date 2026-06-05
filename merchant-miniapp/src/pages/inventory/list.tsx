import { useState, useEffect, useCallback } from 'react'
import { View, Text, Button, Input } from '@tarojs/components'
import { inventoryService } from '../../services/inventory.service'
import { productService } from '../../services/product.service'
import type { IProduct, IStockLog } from '@clotheshub/shared'

export default function InventoryPage() {
  const [tab, setTab] = useState<'stock' | 'log' | 'check'>('stock')
  const [products, setProducts] = useState<IProduct[]>([])
  const [logs, setLogs] = useState<IStockLog[]>([])
  const [_logTotal, setLogTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [modal, setModal] = useState(false)
  const [invType, setInvType] = useState<'in' | 'out'>('in')
  const [selectedProductId, setSelectedProductId] = useState(0)
  const [selectedSkuId, setSelectedSkuId] = useState(0)
  const [qty, setQty] = useState(0)
  const [remark, setRemark] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const selectedProduct = products.find(p => p.id === selectedProductId)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      if (tab === 'stock' || tab === 'check') {
        const res = await productService.getList({ pageSize: 200 })
        setProducts(res.data?.list || [])
      }
      if (tab === 'log') {
        const res = await inventoryService.getLogs({ page: 1, pageSize: 50 })
        setLogs(res.data?.list || [])
        setLogTotal(res.data?.total || 0)
      }
    } catch (err: any) {
      setError(err.message || '加载数据失败')
    } finally {
      setLoading(false)
    }
  }, [tab])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSubmit = async () => {
    if (!selectedSkuId || qty <= 0) {
      setError('请选择SKU并输入数量')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      if (invType === 'in') {
        await inventoryService.stockIn({ productId: selectedProductId, skuId: selectedSkuId, quantity: qty, remark: remark || undefined })
      } else {
        await inventoryService.stockOut({ productId: selectedProductId, skuId: selectedSkuId, quantity: qty, remark: remark || undefined })
      }
      setModal(false)
      setSelectedProductId(0)
      setSelectedSkuId(0)
      setQty(0)
      setRemark('')
      loadData()
    } catch (err: any) {
      setError(err.message || '操作失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <View>
      <View className="page-header">
        <Text style={{ fontSize: 18, color: '#333', marginBottom: 2, fontWeight: 'bold' }}>库存管理</Text>
      </View>
      <View className="flex-row" style={{ marginBottom: 12 }}>
        {[{ k: 'stock', l: '库存列表' }, { k: 'log', l: '流水记录' }, { k: 'check', l: '库存盘点' }].map(t => (
          <Text key={t.k} className={`tag ${tab === t.k ? 'tag-blue' : 'tag-gray'}`} style={{ cursor: 'pointer' }} onClick={() => setTab(t.k as any)}>{t.l}</Text>
        ))}
      </View>

      {error && !modal && <View className="card" style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>{error}</View>}

      {loading ? <View style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</View> : (
        <>
          {tab === 'stock' && (
            <>
              <Button className="btn btn-primary" style={{ marginBottom: 12 }} onClick={() => setModal(true)}>+ 入库/出库</Button>
              {products.map(p => p.skus?.map(s => (
                <View key={s.id} className="flex-between" style={{ padding: '10px 0', borderBottom: '1px solid #f5f5f5' }}>
                  <View>
                    <Text style={{ fontSize: 13 }}>{p.name}</Text>
                    <Text style={{ fontSize: 11, color: '#999' }}>{s.color}/{s.size}</Text>
                  </View>
                  <View style={{ textAlign: 'right' }}>
                    <Text style={{ fontSize: 16, fontWeight: '700', color: s.stock < 10 ? '#ff4d4f' : '#333' }}>{s.stock}</Text>
                    <Text style={{ fontSize: 11, color: '#999' }}>件</Text>
                  </View>
                </View>
              )))}
              {products.length === 0 && <View className="empty"><Text className="icon">📦</Text>暂无库存数据</View>}
            </>
          )}

          {tab === 'log' && (
            <>
              {logs.map(l => (
                <View key={l.id} className="flex-between" style={{ padding: '10px 0', borderBottom: '1px solid #f5f5f5' }}>
                  <View>
                    <Text style={{ fontSize: 13 }}>{l.remark || l.type}</Text>
                    <Text style={{ fontSize: 11, color: '#999' }}>类型：{l.type} · 数量：{l.quantity > 0 ? '+' : ''}{l.quantity}</Text>
                  </View>
                  <Text style={{ fontSize: 11, color: '#999' }}>{l.createdAt ? new Date(l.createdAt).toLocaleDateString() : ''}</Text>
                </View>
              ))}
              {logs.length === 0 && <View className="empty"><Text className="icon">📋</Text>暂无流水记录</View>}
            </>
          )}

          {tab === 'check' && (
            <>
              <Text style={{ fontSize: 12, color: '#999', marginBottom: 8 }}>库存盘点功能（需要对接后端盘点接口）</Text>
              {products.map(p => p.skus?.map(s => (
                <View key={s.id} className="flex-between" style={{ padding: '10px 0', borderBottom: '1px solid #f5f5f5' }}>
                  <View>
                    <Text style={{ fontSize: 13 }}>{p.name}</Text>
                    <Text style={{ fontSize: 11, color: '#999' }}>{s.color}/{s.size}</Text>
                  </View>
                  <View style={{ textAlign: 'right' }}>
                    <Text style={{ fontSize: 12 }}>系统库存：{s.stock}</Text>
                  </View>
                </View>
              )))}
              {products.length === 0 && <View className="empty"><Text className="icon">📦</Text>暂无数据</View>}
            </>
          )}
        </>
      )}

      {modal && (
        <View className="modal-overlay" onClick={() => setModal(false)}>
          <View className="modal-sheet" onClick={e => e.stopPropagation()}>
            <Text style={{ fontSize: 16, marginBottom: 16, textAlign: 'center', fontWeight: 'bold' }}>{invType === 'in' ? '入库登记' : '出库登记'}</Text>
            <View className="form-item">
              <Text>类型</Text>
              <select className="input" value={invType} onChange={e => setInvType(e.target.value as 'in' | 'out')}>
                <option value="in">入库</option><option value="out">出库</option>
              </select>
            </View>
            <View className="form-item">
              <Text>商品</Text>
              <select className="input" value={selectedProductId} onChange={e => { setSelectedProductId(Number(e.target.value)); setSelectedSkuId(0); }}>
                <option value={0}>选择商品</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </View>
            <View className="form-item">
              <Text>SKU</Text>
              <select className="input" value={selectedSkuId} onChange={e => setSelectedSkuId(Number(e.target.value))}>
                <option value={0}>选择SKU</option>
                {selectedProduct?.skus?.map(s => <option key={s.id} value={s.id}>{s.color}/{s.size}</option>)}
              </select>
            </View>
            <View className="form-item">
              <Text>数量</Text>
              <Input className="input" type="number" value={qty || ''} onInput={e => setQty(Number(e.detail.value))} placeholder="请输入数量" />
            </View>
            <View className="form-item">
              <Text>备注</Text>
              <Input className="input" value={remark} onInput={e => setRemark(e.detail.value)} placeholder="备注说明" />
            </View>
            {error && <Text style={{ color: '#ff4d4f', fontSize: 12, marginBottom: 8 }}>{error}</Text>}
            <Button className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} onClick={handleSubmit} disabled={submitting}>
              {submitting ? '提交中...' : '确认'}
            </Button>
          </View>
        </View>
      )}
    </View>
  )
}
