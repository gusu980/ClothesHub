import { useState, useEffect } from 'react'
import { View, Text, Button, Input, Picker, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { plateService } from '../../services/plate.service'
import { productService } from '../../services/product.service'
import type { INumberPlate, IProduct } from '../../types/shared'
import tagIcon from '../../assets/icons/tag.svg'
import PageHeader from '../../components/PageHeader';

const plateStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: '可用', color: 'tag-green' },
  1: { label: '已售', color: 'tag-gray' },
  2: { label: '已退', color: 'tag-orange' },
}

export default function PlateListPage() {
  const [plates, setPlates] = useState<INumberPlate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState<number | ''>('')
  const [showModal, setShowModal] = useState(false)
  const [products, setProducts] = useState<IProduct[]>([])
  const [genProductId, setGenProductId] = useState(0)
  const [productIndex, setProductIndex] = useState(0)
  const [genSkuId, setGenSkuId] = useState(0)
  const [skuIndex, setSkuIndex] = useState(0)
  const [genQuantity, setGenQuantity] = useState(1)
  const [generating, setGenerating] = useState(false)

  const selectedProduct = products.find(p => p.id === genProductId)

  useEffect(() => {
    loadPlates()
    loadProducts()
  }, [])

  const loadPlates = async () => {
    setLoading(true)
    setError('')
    try {
      const params: any = {}
      if (statusFilter !== '') params.status = statusFilter
      const res = await plateService.getList(params)
      const plateList = res?.data?.list || res?.data
      setPlates(Array.isArray(plateList) ? plateList : [])
    } catch (err: any) {
      setError(err.message || '加载号码牌失败')
    } finally {
      setLoading(false)
    }
  }

  const loadProducts = async () => {
    try {
      const res = await productService.getList({ pageSize: 200 })
      const productList = res?.data?.list
      setProducts(Array.isArray(productList) ? productList : [])
    } catch {
      // Silently fail
    }
  }

  useEffect(() => {
    loadPlates()
  }, [statusFilter])

  const handleGenerate = async () => {
    if (!genProductId || !genSkuId || genQuantity <= 0) {
      setError('请选择商品、SKU和数量')
      return
    }
    setGenerating(true)
    setError('')
    try {
      await plateService.generate({ productId: genProductId, skuId: genSkuId, quantity: genQuantity })
      Taro.showToast({ title: '生成成功', icon: 'success' })
      setShowModal(false)
      setGenProductId(0)
      setProductIndex(0)
      setGenSkuId(0)
      setSkuIndex(0)
      setGenQuantity(1)
      loadPlates()
    } catch (err: any) {
      setError(err.message || '生成失败')
    } finally {
      setGenerating(false)
    }
  }

  const handleInvalidate = async (plateId: number) => {
    const res = await Taro.showModal({
      title: '确认作废',
      content: '确认作废该号码牌？此操作不可撤销',
      confirmColor: '#ff4d4f',
    })
    if (!res.confirm) return
    try {
      await plateService.invalidate(plateId)
      Taro.showToast({ title: '已作废', icon: 'success' })
      loadPlates()
    } catch (err: any) {
      setError(err.message || '操作失败')
    }
  }

  const filteredPlates = plates

  return (
    <View className="dashboard-container">
      <PageHeader title="号码牌管理" subtitle={`共 ${filteredPlates.length} 个号码牌`} fallbackUrl="/pages/dashboard/index" fallbackIsTab />

      <View className="flex-row" style={{ marginBottom: 20, flexWrap: 'wrap' }}>
        {[{ v: '', l: '全部' }, { v: 0, l: '可用' }, { v: 1, l: '已售' }, { v: 2, l: '已退' }].map(s => (
          <Text key={String(s.v)} className={`tag ${statusFilter === s.v ? 'tag-blue' : 'tag-gray'}`} onClick={() => setStatusFilter(s.v as any)}>{s.l}</Text>
        ))}
      </View>

      <Button className="btn btn-primary" style={{ marginBottom: 20 }} onClick={() => setShowModal(true)}>批量生成号码牌</Button>

      {error && <View className="error-card" style={{ marginBottom: 16 }}><Text>{error}</Text></View>}

      {loading ? (
        <View className="loading-container"><Text>加载中...</Text></View>
      ) : (
        <>
          {filteredPlates.map(p => {
            const statusInfo = plateStatusMap[p.status] || { label: '未知', color: 'tag-gray' }
            return (
              <View key={p.id} className="card" style={{ marginBottom: 12 }}>
                <View className="flex-between">
                  <View>
                    <Text style={{ fontSize: 15, fontWeight: '600', color: '#1a1a2e' }}>{p.plateCode}</Text>
                    <Text style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                      商品ID: {p.productId} · SKU ID: {p.skuId}
                    </Text>
                    {p.product && <Text style={{ fontSize: 13, color: '#666', marginTop: 4 }}>{p.product.name}</Text>}
                    {p.sku && <Text style={{ fontSize: 12, color: '#999' }}>{p.sku.color}/{p.sku.size}</Text>}
                  </View>
                  <View style={{ textAlign: 'right' }}>
                    <Text className={`tag ${statusInfo.color}`}>{statusInfo.label}</Text>
                    {p.status === 0 && (
                      <Button className="btn btn-small btn-danger" style={{ marginTop: 8 }} onClick={() => handleInvalidate(p.id)}>作废</Button>
                    )}
                  </View>
                </View>
              </View>
            )
          })}
          {filteredPlates.length === 0 && <View className="empty"><Image className="icon" src={tagIcon} mode="aspectFit" /><Text>暂无号码牌</Text></View>}
        </>
      )}

      {showModal && (
        <View className="modal-overlay" onClick={() => setShowModal(false)}>
          <View className="modal-sheet" onClick={e => e.stopPropagation()}>
            <Text style={{ fontSize: 18, marginBottom: 24, textAlign: 'center', fontWeight: '600', color: '#1a1a2e' }}>批量生成号码牌</Text>

            <View className="form-item">
              <Text className="form-label">选择商品</Text>
              <Picker
                mode="selector"
                range={products.map(p => p.name)}
                value={productIndex}
                onChange={e => {
                  const idx = Number(e.detail.value)
                  setProductIndex(idx)
                  setGenProductId(products[idx]?.id || 0)
                  setGenSkuId(0)
                  setSkuIndex(0)
                }}
              >
                <View className="input picker-input">
                  <Text>{productIndex > 0 ? products[productIndex]?.name : '请选择商品'}</Text>
                </View>
              </Picker>
            </View>

            <View className="form-item">
              <Text className="form-label">选择SKU</Text>
              <Picker
                mode="selector"
                range={selectedProduct?.skus?.map(s => `${s.color}/${s.size} - ¥${s.price}`) || []}
                value={skuIndex}
                onChange={e => {
                  const idx = Number(e.detail.value)
                  setSkuIndex(idx)
                  setGenSkuId(selectedProduct?.skus?.[idx]?.id || 0)
                }}
              >
                <View className="input picker-input">
                  <Text>{skuIndex > 0 && selectedProduct?.skus?.[skuIndex] ? `${selectedProduct.skus[skuIndex].color}/${selectedProduct.skus[skuIndex].size}` : '请选择SKU'}</Text>
                </View>
              </Picker>
            </View>

            <View className="form-item">
              <Text className="form-label">生成数量</Text>
              <Input className="input" type="number" value={genQuantity} onInput={e => setGenQuantity(Number(e.detail.value))} placeholder="生成数量" />
            </View>

            {error && <View className="error-card" style={{ marginBottom: 16 }}><Text>{error}</Text></View>}

            <Button className="btn btn-primary" style={{ width: '100%', marginTop: 8, height: 48 }} onClick={handleGenerate} disabled={generating}>
              {generating ? '生成中...' : '确认生成'}
            </Button>
          </View>
        </View>
      )}
    </View>
  )
}
