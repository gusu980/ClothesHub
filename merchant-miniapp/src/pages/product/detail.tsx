import { useState, useEffect } from 'react'
import { View, Text, Button, Image } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { safeBack } from '../../utils/nav';
import PageHeader from '../../components/PageHeader';
import { productService } from '../../services/product.service'
import type { IProduct } from '../../types/shared'
import emptyBoxIcon from '../../assets/icons/empty-box.svg'
import alertSuccessIcon from '../../assets/icons/alert-success.svg'
import closeIcon from '../../assets/icons/close.svg'
import { useShare } from '../../utils/share'
import { resolveImageUrl } from '../../utils/image'

export default function ProductDetailPage() {
  const router = useRouter()
  const id = router.params.id
  const [product, setProduct] = useState<IProduct | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  /** 分享商品给客户 */
  useShare(() => ({
    title: product ? `${product.name} ¥${product.price}` : 'ClothesHub 商品',
    path: `/pages/product/detail?id=${id}`,
    query: `id=${id}`,
    imageUrl: resolveImageUrl(product?.mainImage),
  }))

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
    return <View className="loading-container"><Text>加载中...</Text></View>
  }

  if (error || !product) {
    return (
      <View className="empty">
        <View className="icon"><Image className="icon-img" src={emptyBoxIcon} mode="aspectFit" /></View>
        <Text>{error || '商品不存在'}</Text>
        <Button className="btn btn-secondary" style={{ marginTop: 12 }} onClick={() => safeBack('/pages/dashboard/index')}>返回</Button>
      </View>
    )
  }

  const p = product

  return (
    <View className="mp-page">
      <PageHeader
        title="商品详情"
        fallbackUrl="/pages/dashboard/index"
        fallbackIsTab
        extra={
          <View style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Button className="btn btn-sm btn-primary" onClick={() => Taro.navigateTo({ url: '/pages/product/edit?id=' + p.id })}>编辑</Button>
            <Text className={`tag ${p.status === 1 ? 'tag-success' : 'tag-neutral'}`}>{p.status === 1 ? '在售' : '已下架'}</Text>
          </View>
        }
      />
      <View className="card">
        <Text className="list-item-title" style={{ display: 'block', fontSize: 16, marginBottom: 8 }}>{p.name}</Text>
        <View className="flex-row" style={{ marginBottom: 8 }}>
          <Text style={{ fontSize: 22, color: 'var(--danger)', fontWeight: 700 }}>¥{p.price}</Text>
          {p.originalPrice && <Text className="text-muted" style={{ fontSize: 13, textDecoration: 'line-through' }}>¥{p.originalPrice}</Text>}
        </View>
        <Text className="list-item-meta">成本价：¥{p.costPrice || '-'} · 分类ID：{p.categoryId} · 已售：{p.soldCount}</Text>
        <Text className="list-item-desc">{p.description || '暂无描述'}</Text>
      </View>
      <View className="card">
        <View className="card-header">
          <Text className="card-title">SKU 规格</Text>
        </View>
        {p.skus && p.skus.map(s => (
          <View key={s.id} className="data-row">
            <Text className="data-row-label">{s.color} / {s.size}</Text>
            <View style={{ textAlign: 'right' }}>
              <Text className="data-row-value" style={{ display: 'block' }}>¥{s.price}</Text>
              <Text style={{ fontSize: 11, color: s.stock < 10 ? 'var(--danger)' : 'var(--gray-500)' }}>库存 {s.stock}</Text>
            </View>
          </View>
        ))}
        {(!p.skus || p.skus.length === 0) && <Text className="list-item-desc">暂无SKU</Text>}
      </View>
      <View className="card">
        <View className="card-header">
          <Text className="card-title">试衣设置</Text>
        </View>
        <View className="flex-row">
          <Image className="icon-inline" src={p.tryonEnabled ? alertSuccessIcon : closeIcon} mode="aspectFit" />
          <Text style={{ fontSize: 13, color: p.tryonEnabled ? 'var(--success)' : 'var(--ink-muted)' }}>
            {p.tryonEnabled ? '已开启在线试衣' : '未开启在线试衣'}
          </Text>
        </View>
      </View>
    </View>
  )
}
