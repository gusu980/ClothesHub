import { useState, useEffect } from 'react'
import { View, Text, Button, Input, Textarea, Picker } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { safeBack } from '../../utils/nav';
import { productService } from '../../services/product.service'
import type { IProduct, ICategory, ICreateSkuDTO } from '../../types/shared'
import PageHeader from '../../components/PageHeader';

export default function ProductEditPage() {
  const router = useRouter()
  const id = router.params.id
  const isEdit = Boolean(id)

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [categories, setCategories] = useState<ICategory[]>([])

  // Form fields
  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState(0)
  const [categoryIndex, setCategoryIndex] = useState(0)
  const [price, setPrice] = useState(0)
  const [originalPrice, setOriginalPrice] = useState(0)
  const [costPrice, setCostPrice] = useState(0)
  const [mainImage, setMainImage] = useState('')
  const [images, setImages] = useState('')
  const [description, setDescription] = useState('')
  const [tryonEnabled, setTryonEnabled] = useState(0)
  const [tryonIndex, setTryonIndex] = useState(0)
  const [status, setStatus] = useState(1)
  const [statusIndex, setStatusIndex] = useState(0)
  const [skus, setSkus] = useState<ICreateSkuDTO[]>([{ color: '', size: '', price: 0, stock: 0 }])

  useEffect(() => {
    loadCategories()
    if (isEdit && id) {
      loadProduct(Number(id))
    }
  }, [id])

  const loadCategories = async () => {
    try {
      const res = await productService.getCategories()
      const catData = res?.data
      setCategories(Array.isArray(catData) ? catData : [])
    } catch {
      // Silently fail
    }
  }

  const loadProduct = async (productId: number) => {
    setLoading(true)
    try {
      const res = await productService.getDetail(productId)
      const p: IProduct = res.data
      setName(p.name)
      setCategoryId(p.categoryId)
      setPrice(Number(p.price) || 0)
      setOriginalPrice(Number(p.originalPrice) || 0)
      setCostPrice(Number(p.costPrice) || 0)
      setMainImage(p.mainImage || '')
      setImages((p.images || []).join('\n'))
      setDescription(p.description || '')
      setTryonEnabled(p.tryonEnabled)
      setTryonIndex(p.tryonEnabled)
      // status: 1=上架、0=下架；picker 下标 0=上架、1=下架
      setStatus(p.status)
      setStatusIndex(p.status === 1 ? 0 : 1)
      if (p.skus && p.skus.length > 0) {
        setSkus(p.skus.map(s => ({ color: s.color, size: s.size, price: Number(s.price) || 0, stock: s.stock })))
      }
    } catch (err: any) {
      setError(err.message || '加载商品失败')
    } finally {
      setLoading(false)
    }
  }

  const addSku = () => {
    setSkus([...skus, { color: '', size: '', price: 0, stock: 0 }])
  }

  const removeSku = (index: number) => {
    if (skus.length <= 1) return
    setSkus(skus.filter((_, i) => i !== index))
  }

  const updateSku = (index: number, field: keyof ICreateSkuDTO, value: string | number) => {
    const newSkus = [...skus]
    ;(newSkus[index] as any)[field] = value
    setSkus(newSkus)
  }

  const handleSubmit = async () => {
    if (!name.trim()) { setError('请输入商品名称'); return }
    if (!categoryId) { setError('请选择分类'); return }
    if (price <= 0) { setError('请输入有效价格'); return }
    if (skus.some(s => !s.color || !s.size)) { setError('请完善所有SKU的颜色和尺码'); return }

    setSaving(true)
    setError('')

    const imageData = images ? images.split('\n').map(s => s.trim()).filter(Boolean) : []
    const payload = {
      name: name.trim(),
      categoryId,
      price,
      originalPrice: originalPrice || undefined,
      costPrice: costPrice || undefined,
      mainImage: mainImage || undefined,
      images: imageData.length > 0 ? imageData : undefined,
      description: description || undefined,
      tryonEnabled,
      status: status as any,
      skus,
    }

    try {
      if (isEdit && id) {
        await productService.update(Number(id), payload)
      } else {
        await productService.create(payload as any)
      }
      Taro.showToast({ title: '保存成功', icon: 'success' })
      setTimeout(() => safeBack('/pages/dashboard/index'), 1000)
    } catch (err: any) {
      setError(err.message || '保存失败')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <View className="loading-container"><Text>加载中...</Text></View>
  }

  return (
    <View className="dashboard-container">
      <PageHeader
        title={isEdit ? '编辑商品' : '新建商品'}
        fallbackUrl="/pages/product/list"
        fallbackIsTab
      />

      {error && <View className="error-card" style={{ marginBottom: 24 }}><Text>{error}</Text></View>}

      <View className="card">
        <View className="form-item">
          <Text className="form-label">商品名称 *</Text>
          <Input className="input" value={name} onInput={e => setName(e.detail.value)} placeholder="请输入商品名称" />
        </View>
        <View className="form-item">
          <Text className="form-label">分类 *</Text>
          <Picker
            mode="selector"
            range={categories.map(c => c.name)}
            value={categoryIndex}
            onChange={e => {
              const idx = Number(e.detail.value)
              setCategoryIndex(idx)
              setCategoryId(categories[idx]?.id || 0)
            }}
          >
            <View className="input picker-input">
              <Text>{categoryIndex > 0 ? categories[categoryIndex]?.name : '请选择分类'}</Text>
            </View>
          </Picker>
        </View>
        <View className="form-item">
          <Text className="form-label">售价 *</Text>
          <Input className="input" type="digit" value={price || ''} onInput={e => setPrice(Number(e.detail.value))} placeholder="销售价格" />
        </View>
        <View className="form-item">
          <Text className="form-label">原价</Text>
          <Input className="input" type="digit" value={originalPrice || ''} onInput={e => setOriginalPrice(Number(e.detail.value))} placeholder="划线价（选填）" />
        </View>
        <View className="form-item">
          <Text className="form-label">成本价</Text>
          <Input className="input" type="digit" value={costPrice || ''} onInput={e => setCostPrice(Number(e.detail.value))} placeholder="成本价（选填）" />
        </View>
        <View className="form-item">
          <Text className="form-label">主图URL</Text>
          <Input className="input" value={mainImage} onInput={e => setMainImage(e.detail.value)} placeholder="商品主图链接" />
        </View>
        <View className="form-item">
          <Text className="form-label">图片列表（每行一个URL）</Text>
          <Textarea className="input textarea-input" value={images} onInput={e => setImages(e.detail.value)} placeholder="图片链接，每行一个" />
        </View>
        <View className="form-item">
          <Text className="form-label">描述</Text>
          <Textarea className="input textarea-input" value={description} onInput={e => setDescription(e.detail.value)} placeholder="商品描述" />
        </View>
        <View className="form-item">
          <Text className="form-label">在线试衣</Text>
          <Picker
            mode="selector"
            range={['关闭', '开启']}
            value={tryonIndex}
            onChange={e => {
              const idx = Number(e.detail.value)
              setTryonIndex(idx)
              setTryonEnabled(idx)
            }}
          >
            <View className="input picker-input">
              <Text>{tryonIndex === 1 ? '开启' : '关闭'}</Text>
            </View>
          </Picker>
        </View>
        {isEdit && <View className="form-item">
          <Text className="form-label">状态</Text>
          <Picker
            mode="selector"
            range={['上架', '下架']}
            value={statusIndex}
            onChange={e => {
              const idx = Number(e.detail.value)
              setStatusIndex(idx)
              setStatus(idx === 0 ? 1 : 0)
            }}
          >
            <View className="input picker-input">
              <Text>{status === 1 ? '上架' : '下架'}</Text>
            </View>
          </Picker>
        </View>}
      </View>

      <View className="card">
        <View className="flex-between" style={{ marginBottom: 20 }}>
          <Text className="card-title">SKU 规格</Text>
          <Button className="btn btn-small btn-primary" onClick={addSku}>+ 添加SKU</Button>
        </View>
        {skus.map((sku, i) => (
          <View key={i} style={{ padding: '16px 0', borderBottom: '1px solid #f0f0f5' }}>
            <View style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <Input className="input" style={{ flex: 1, minWidth: 100 }} placeholder="颜色" value={sku.color} onInput={e => updateSku(i, 'color', e.detail.value)} />
              <Input className="input" style={{ flex: 1, minWidth: 100 }} placeholder="尺码" value={sku.size} onInput={e => updateSku(i, 'size', e.detail.value)} />
              <Input className="input" style={{ width: 100 }} type="digit" placeholder="价格" value={sku.price || ''} onInput={e => updateSku(i, 'price', Number(e.detail.value))} />
              <Input className="input" style={{ width: 100 }} type="number" placeholder="库存" value={sku.stock || ''} onInput={e => updateSku(i, 'stock', Number(e.detail.value))} />
              {skus.length > 1 && <Button className="btn btn-small btn-danger" onClick={() => removeSku(i)}>删除</Button>}
            </View>
          </View>
        ))}
      </View>

      <Button className="btn btn-primary" style={{ width: '100%', marginTop: 24, height: 48 }} onClick={handleSubmit} disabled={saving}>
        {saving ? '保存中...' : (isEdit ? '保存修改' : '创建商品')}
      </Button>
    </View>
  )
}
