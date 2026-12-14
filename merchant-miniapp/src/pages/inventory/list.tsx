import { useState, useEffect, useCallback } from 'react'
import { View, Text, Button, Input, Picker, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { inventoryService } from '../../services/inventory.service'
import { productService } from '../../services/product.service'
import type { IProduct, IStockLog } from '../../types/shared'
import emptyBoxIcon from '../../assets/icons/empty-box.svg'
import inventoryIcon from '../../assets/icons/inventory.svg'
import PageHeader from '../../components/PageHeader';

export default function InventoryPage() {
  const [tab, setTab] = useState<'stock' | 'log' | 'check'>('stock')
  const [products, setProducts] = useState<IProduct[]>([])
  const [logs, setLogs] = useState<IStockLog[]>([])
  const [_logTotal, setLogTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [modal, setModal] = useState(false)
  const [invType, setInvType] = useState<'in' | 'out'>('in')
  const [invTypeIndex, setInvTypeIndex] = useState(0)
  const [selectedProductId, setSelectedProductId] = useState(0)
  const [productIndex, setProductIndex] = useState(0)
  const [selectedSkuId, setSelectedSkuId] = useState(0)
  const [skuIndex, setSkuIndex] = useState(0)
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
        const productList = res?.data?.list
        setProducts(Array.isArray(productList) ? productList : [])
      }
      if (tab === 'log') {
        const res = await inventoryService.getLogs({ page: 1, pageSize: 50 })
        const logList = res?.data?.list
        setLogs(Array.isArray(logList) ? logList : [])
        setLogTotal(res?.data?.total || 0)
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
      Taro.showToast({ title: '操作成功', icon: 'success' })
      setModal(false)
      setSelectedProductId(0)
      setProductIndex(0)
      setSelectedSkuId(0)
      setSkuIndex(0)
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
    <View className="dashboard-container">
      <PageHeader title="库存管理" fallbackUrl="/pages/dashboard/index" fallbackIsTab />

      <View className="flex-row" style={{ marginBottom: 24, flexWrap: 'wrap' }}>
        {[{ k: 'stock', l: '库存列表' }, { k: 'log', l: '流水记录' }, { k: 'check', l: '库存盘点' }].map(t => (
          <Text key={t.k} className={`tag ${tab === t.k ? 'tag-blue' : 'tag-gray'}`} onClick={() => setTab(t.k as any)}>{t.l}</Text>
        ))}
      </View>

      {error && !modal && <View className="error-card" style={{ marginBottom: 24 }}><Text>{error}</Text></View>}

      {loading ? (
        <View className="loading-container"><Text>加载中...</Text></View>
      ) : (
        <>
          {tab === 'stock' && (
            <>
              <Button className="btn btn-primary" style={{ marginBottom: 24 }} onClick={() => setModal(true)}>+ 入库/出库</Button>
              {products.map(p => p.skus?.map(s => (
                <View key={s.id} className="card" style={{ marginBottom: 12 }}>
                  <View className="flex-between">
                    <View>
                      <Text style={{ fontSize: 15, fontWeight: '500', color: '#1a1a2e' }}>{p.name}</Text>
                      <Text style={{ fontSize: 12, color: '#999', marginTop: 4 }}>{s.color}/{s.size}</Text>
                    </View>
                    <View style={{ textAlign: 'right' }}>
                      <Text style={{ fontSize: 24, fontWeight: '700', color: s.stock < 10 ? '#ff4d4f' : '#333' }}>{s.stock}</Text>
                      <Text style={{ fontSize: 11, color: '#999' }}>件</Text>
                    </View>
                  </View>
                </View>
              )))}
              {products.length === 0 && <View className="empty"><Image className="icon" src={emptyBoxIcon} mode="aspectFit" /><Text>暂无库存数据</Text></View>}
            </>
          )}

          {tab === 'log' && (
            <>
              {logs.map(l => (
                <View key={l.id} className="card" style={{ marginBottom: 12 }}>
                  <View className="flex-between">
                    <View>
                      <Text style={{ fontSize: 14, fontWeight: '500', color: '#1a1a2e' }}>{l.remark || l.type}</Text>
                      <Text style={{ fontSize: 12, color: '#999', marginTop: 4 }}>类型：{l.type} · 数量：{l.quantity > 0 ? '+' : ''}{l.quantity}</Text>
                    </View>
                    <Text style={{ fontSize: 12, color: '#999' }}>{l.createdAt ? new Date(l.createdAt).toLocaleDateString() : ''}</Text>
                  </View>
                </View>
              ))}
              {logs.length === 0 && <View className="empty"><Image className="icon" src={inventoryIcon} mode="aspectFit" /><Text>暂无流水记录</Text></View>}
            </>
          )}

          {tab === 'check' && (
            <>
              <Text style={{ fontSize: 13, color: '#999', marginBottom: 16 }}>库存盘点功能（需要对接后端盘点接口）</Text>
              {products.map(p => p.skus?.map(s => (
                <View key={s.id} className="card" style={{ marginBottom: 12 }}>
                  <View className="flex-between">
                    <View>
                      <Text style={{ fontSize: 14, fontWeight: '500', color: '#1a1a2e' }}>{p.name}</Text>
                      <Text style={{ fontSize: 12, color: '#999', marginTop: 4 }}>{s.color}/{s.size}</Text>
                    </View>
                    <Text style={{ fontSize: 13, color: '#666' }}>系统库存：{s.stock}</Text>
                  </View>
                </View>
              )))}
              {products.length === 0 && <View className="empty"><Image className="icon" src={emptyBoxIcon} mode="aspectFit" /><Text>暂无数据</Text></View>}
            </>
          )}
        </>
      )}

      {modal && (
        <View className="modal-overlay" onClick={() => setModal(false)}>
          <View className="modal-sheet" onClick={e => e.stopPropagation()}>
            <Text style={{ fontSize: 18, marginBottom: 24, textAlign: 'center', fontWeight: '600', color: '#1a1a2e' }}>{invType === 'in' ? '入库登记' : '出库登记'}</Text>

            <View className="form-item">
              <Text className="form-label">类型</Text>
              <Picker
                mode="selector"
                range={['入库', '出库']}
                value={invTypeIndex}
                onChange={e => {
                  const idx = Number(e.detail.value)
                  setInvTypeIndex(idx)
                  setInvType(idx === 0 ? 'in' : 'out')
                }}
              >
                <View className="input picker-input">
                  <Text>{invTypeIndex === 0 ? '入库' : '出库'}</Text>
                </View>
              </Picker>
            </View>

            <View className="form-item">
              <Text className="form-label">商品</Text>
              <Picker
                mode="selector"
                range={products.map(p => p.name)}
                value={productIndex}
                onChange={e => {
                  const idx = Number(e.detail.value)
                  setProductIndex(idx)
                  setSelectedProductId(products[idx]?.id || 0)
                  setSelectedSkuId(0)
                  setSkuIndex(0)
                }}
              >
                <View className="input picker-input">
                  <Text>{productIndex > 0 ? products[productIndex]?.name : '选择商品'}</Text>
                </View>
              </Picker>
            </View>

            <View className="form-item">
              <Text className="form-label">SKU</Text>
              <Picker
                mode="selector"
                range={selectedProduct?.skus?.map(s => `${s.color}/${s.size}`) || []}
                value={skuIndex}
                onChange={e => {
                  const idx = Number(e.detail.value)
                  setSkuIndex(idx)
                  setSelectedSkuId(selectedProduct?.skus?.[idx]?.id || 0)
                }}
              >
                <View className="input picker-input">
                  <Text>{skuIndex > 0 && selectedProduct?.skus?.[skuIndex] ? `${selectedProduct.skus[skuIndex].color}/${selectedProduct.skus[skuIndex].size}` : '选择SKU'}</Text>
                </View>
              </Picker>
            </View>

            <View className="form-item">
              <Text className="form-label">数量</Text>
              <Input className="input" type="number" value={qty || ''} onInput={e => setQty(Number(e.detail.value))} placeholder="请输入数量" />
            </View>

            <View className="form-item">
              <Text className="form-label">备注</Text>
              <Input className="input" value={remark} onInput={e => setRemark(e.detail.value)} placeholder="备注说明" />
            </View>

            {error && <View className="error-card" style={{ marginBottom: 16 }}><Text>{error}</Text></View>}

            <Button className="btn btn-primary" style={{ width: '100%', marginTop: 8, height: 48 }} onClick={handleSubmit} disabled={submitting}>
              {submitting ? '提交中...' : '确认'}
            </Button>
          </View>
        </View>
      )}
    </View>
  )
}
