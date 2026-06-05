import { useState, useEffect } from 'react'
import { View, Text, Button, Input, Textarea } from '@tarojs/components'
import { useNavigate, useParams } from 'react-router-dom'
import { productService } from '../../services/product.service'
import type { IProduct, ICategory, ICreateSkuDTO } from '@clotheshub/shared'

export default function ProductEditPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [categories, setCategories] = useState<ICategory[]>([])

  // Form fields
  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState(0)
  const [price, setPrice] = useState(0)
  const [originalPrice, setOriginalPrice] = useState(0)
  const [costPrice, setCostPrice] = useState(0)
  const [mainImage, setMainImage] = useState('')
  const [images, setImages] = useState('')
  const [description, setDescription] = useState('')
  const [tryonEnabled, setTryonEnabled] = useState(0)
  const [status, setStatus] = useState(1)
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
      setCategories(res.data || [])
    } catch {
      // Silently fail - categories are optional
    }
  }

  const loadProduct = async (productId: number) => {
    setLoading(true)
    try {
      const res = await productService.getDetail(productId)
      const p: IProduct = res.data
      setName(p.name)
      setCategoryId(p.categoryId)
      setPrice(p.price)
      setOriginalPrice(p.originalPrice || 0)
      setCostPrice(p.costPrice || 0)
      setMainImage(p.mainImage || '')
      setImages((p.images || []).join('\n'))
      setDescription(p.description || '')
      setTryonEnabled(p.tryonEnabled)
      setStatus(p.status)
      if (p.skus && p.skus.length > 0) {
        setSkus(p.skus.map(s => ({ color: s.color, size: s.size, price: s.price, stock: s.stock })))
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
      navigate('/products')
    } catch (err: any) {
      setError(err.message || '保存失败')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <View style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</View>
  }

  return (
    <View>
      <View className="page-header">
        <Button className="btn btn-small btn-default" onClick={() => navigate('/products')}>← 返回</Button>
        <Text style={{ fontSize: 18, color: '#333', marginBottom: 2, fontWeight: 'bold', marginLeft: 8 }}>{isEdit ? '编辑商品' : '新建商品'}</Text>
      </View>

      {error && <View className="card" style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>{error}</View>}

      <View className="card">
        <View className="form-item">
          <Text>商品名称 *</Text>
          <Input className="input" value={name} onInput={e => setName(e.detail.value)} placeholder="请输入商品名称" />
        </View>
        <View className="form-item">
          <Text>分类 *</Text>
          <select className="input" value={categoryId} onChange={e => setCategoryId(Number(e.target.value))}>
            <option value={0}>请选择分类</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </View>
        <View className="form-item">
          <Text>售价 *</Text>
          <Input className="input" type="number" value={price || ''} onInput={e => setPrice(Number(e.detail.value))} placeholder="销售价格" />
        </View>
        <View className="form-item">
          <Text>原价</Text>
          <Input className="input" type="number" value={originalPrice || ''} onInput={e => setOriginalPrice(Number(e.detail.value))} placeholder="划线价（选填）" />
        </View>
        <View className="form-item">
          <Text>成本价</Text>
          <Input className="input" type="number" value={costPrice || ''} onInput={e => setCostPrice(Number(e.detail.value))} placeholder="成本价（选填）" />
        </View>
        <View className="form-item">
          <Text>主图URL</Text>
          <Input className="input" value={mainImage} onInput={e => setMainImage(e.detail.value)} placeholder="商品主图链接" />
        </View>
        <View className="form-item">
          <Text>图片列表（每行一个URL）</Text>
          <Textarea className="input" value={images} onInput={e => setImages(e.detail.value)} placeholder="图片链接，每行一个" />
        </View>
        <View className="form-item">
          <Text>描述</Text>
          <Textarea className="input" value={description} onInput={e => setDescription(e.detail.value)} placeholder="商品描述" />
        </View>
        <View className="form-item">
          <Text>在线试衣</Text>
          <select className="input" value={tryonEnabled} onChange={e => setTryonEnabled(Number(e.target.value))}>
            <option value={0}>关闭</option><option value={1}>开启</option>
          </select>
        </View>
        {isEdit && <View className="form-item">
          <Text>状态</Text>
          <select className="input" value={status} onChange={e => setStatus(Number(e.target.value))}>
            <option value={1}>上架</option><option value={0}>下架</option>
          </select>
        </View>}
      </View>

      <View className="card">
        <View className="card-header flex-between">
          <Text style={{ fontSize: 15, color: '#333', fontWeight: 'bold' }}>SKU 规格</Text>
          <Button className="btn btn-small btn-primary" onClick={addSku}>+ 添加SKU</Button>
        </View>
        {skus.map((sku, i) => (
          <View key={i} style={{ padding: '8px 0', borderBottom: '1px solid #f5f5f5' }}>
            <View style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <Input className="input" style={{ flex: 1, minWidth: 60 }} placeholder="颜色" value={sku.color} onInput={e => updateSku(i, 'color', e.detail.value)} />
              <Input className="input" style={{ flex: 1, minWidth: 60 }} placeholder="尺码" value={sku.size} onInput={e => updateSku(i, 'size', e.detail.value)} />
              <Input className="input" style={{ width: 80 }} type="number" placeholder="价格" value={sku.price || ''} onInput={e => updateSku(i, 'price', Number(e.detail.value))} />
              <Input className="input" style={{ width: 80 }} type="number" placeholder="库存" value={sku.stock || ''} onInput={e => updateSku(i, 'stock', Number(e.detail.value))} />
              {skus.length > 1 && <Button className="btn btn-small btn-danger" onClick={() => removeSku(i)}>删除</Button>}
            </View>
          </View>
        ))}
      </View>

      <Button className="btn btn-primary" style={{ width: '100%', marginTop: 12 }} onClick={handleSubmit} disabled={saving}>
        {saving ? '保存中...' : (isEdit ? '保存修改' : '创建商品')}
      </Button>
    </View>
  )
}
