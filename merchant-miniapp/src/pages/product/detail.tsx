import { useState, useEffect } from 'react'
import { View, Text, Button } from '@tarojs/components'
import { useNavigate, useParams } from 'react-router-dom'
import { productService } from '../../services/product.service'
import type { IProduct } from '@clotheshub/shared'

export default function ProductDetailPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<IProduct | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (id) loadProduct(Number(id))
  }, [id])

  const loadProduct = async (productId: number) => {
    setLoading(true)
    setError('')
    try {
      const res = await productService.getDetail(productId)
      setProduct(res.data)
    } catch (err: any) {
      setError(err.message || '加载商品失败')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <View style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</View>
  }

  if (error || !product) {
    return (
      <View className="empty">
        <Text className="icon">🔍</Text>{error || '商品不存在'}
        <Button className="btn btn-default" style={{ marginTop: 12 }} onClick={() => navigate('/products')}>返回</Button>
      </View>
    )
  }

  const p = product

  return (
    <View>
      <View className="page-header flex-between">
        <View><Button className="btn btn-small btn-default" onClick={() => navigate('/products')}>← 返回</Button></View>
        <View style={{ display: 'flex', gap: 8 }}>
          <Button className="btn btn-small btn-primary" onClick={() => navigate(`/products/${p.id}/edit`)}>编辑</Button>
          <Text className={`tag ${p.status === 1 ? 'tag-green' : 'tag-gray'}`}>{p.status === 1 ? '在售' : '已下架'}</Text>
        </View>
      </View>
      <View className="card">
        <Text style={{ fontSize: 16, marginBottom: 8, fontWeight: 'bold' }}>{p.name}</Text>
        <View className="flex-row" style={{ marginBottom: 8 }}>
          <Text style={{ fontSize: 22, color: '#ff4d4f', fontWeight: '700' }}>¥{p.price}</Text>
          {p.originalPrice && <Text style={{ fontSize: 13, color: '#999', textDecoration: 'line-through' }}>¥{p.originalPrice}</Text>}
        </View>
        <Text className="meta">成本价：¥{p.costPrice || '-'} · 分类ID：{p.categoryId} · 已售：{p.soldCount}</Text>
        <Text style={{ fontSize: 13, color: '#666', marginTop: 8 }}>{p.description || '暂无描述'}</Text>
      </View>
      <View className="card">
        <View className="card-header">
          <Text style={{ fontSize: 15, color: '#333', fontWeight: 'bold' }}>SKU 规格</Text>
        </View>
        {p.skus && p.skus.map(s => (
          <View key={s.id} className="flex-between" style={{ padding: '8px 0', borderBottom: '1px solid #f5f5f5' }}>
            <View><Text style={{ fontSize: 13 }}>{s.color} / {s.size}</Text></View>
            <View style={{ textAlign: 'right' }}>
              <Text style={{ fontSize: 14, fontWeight: '500' }}>¥{s.price}</Text>
              <Text style={{ fontSize: 11, color: s.stock < 10 ? '#ff4d4f' : '#999' }}>库存 {s.stock}</Text>
            </View>
          </View>
        ))}
        {(!p.skus || p.skus.length === 0) && <Text style={{ fontSize: 13, color: '#999' }}>暂无SKU</Text>}
      </View>
      <View className="card">
        <View className="card-header">
          <Text style={{ fontSize: 15, color: '#333', fontWeight: 'bold' }}>试衣设置</Text>
        </View>
        <Text style={{ fontSize: 13, color: p.tryonEnabled ? '#52c41a' : '#999' }}>{p.tryonEnabled ? '✅ 已开启在线试衣' : '❌ 未开启在线试衣'}</Text>
      </View>
    </View>
  )
}
