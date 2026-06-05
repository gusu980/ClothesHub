import { useState, useEffect, useCallback } from 'react'
import { View, Text, Button, Input } from '@tarojs/components'
import { useNavigate } from 'react-router-dom'
import { productService } from '../../services/product.service'
import type { IProduct, ICategory } from '@clotheshub/shared'

export default function ProductListPage() {
  const navigate = useNavigate()
  const [keyword, setKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState<number | ''>('')
  const [catFilter, setCatFilter] = useState<number>(0)
  const [categories, setCategories] = useState<ICategory[]>([])
  const [products, setProducts] = useState<IProduct[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [productRes, catRes] = await Promise.all([
        productService.getList({
          keyword: keyword || undefined,
          status: statusFilter !== '' ? statusFilter : undefined,
          categoryId: catFilter || undefined,
          page,
          pageSize: 20,
        }),
        categories.length === 0 ? productService.getCategories() : Promise.resolve(null),
      ])
      setProducts(productRes.data?.list || [])
      setTotal(productRes.data?.total || 0)
      if (catRes) setCategories(catRes.data || [])
    } catch (err: any) {
      setError(err.message || '加载商品失败')
    } finally {
      setLoading(false)
    }
  }, [keyword, statusFilter, catFilter, page, categories.length])

  useEffect(() => {
    loadData()
  }, [loadData])

  const toggleStatus = async (id: number, current: number) => {
    try {
      await productService.updateStatus(id, current === 1 ? 0 : 1)
      loadData()
    } catch (err: any) {
      alert(err.message || '操作失败')
    }
  }

  const topCategories = categories.filter(c => !c.parentId || c.parentId === 0)

  return (
    <View>
      <View className="page-header">
        <Text style={{ fontSize: 18, color: '#333', marginBottom: 2, fontWeight: 'bold' }}>商品管理</Text>
        <View style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 12, color: '#999' }}>{total} 个商品</Text>
          <Button className="btn btn-small btn-primary" onClick={() => navigate('/products/new')}>+ 新建</Button>
        </View>
      </View>
      <View className="search-bar">
        <Input className="input" placeholder="搜索商品名称/SKU" value={keyword} onInput={e => setKeyword(e.detail.value)} />
        <select className="input" style={{ width: 100 }} value={catFilter} onChange={e => setCatFilter(Number(e.target.value))}>
          <option value={0}>全部分类</option>
          {topCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </View>
      <View className="flex-row" style={{ marginBottom: 12 }}>
        {[{ v: '', l: '全部' }, { v: 1, l: '在售' }, { v: 0, l: '已下架' }].map(s => (
          <Text key={s.v} className={`tag ${statusFilter === s.v ? 'tag-blue' : 'tag-gray'}`} style={{ cursor: 'pointer' }} onClick={() => { setStatusFilter(s.v === '' ? '' : Number(s.v)); setPage(1); }}>{s.l}</Text>
        ))}
      </View>

      {error && <View className="card" style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>{error}</View>}

      {loading ? <View style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</View> : (
        <>
          {products.map(p => (
            <View key={p.id} className="card flex-between" onClick={() => navigate(`/products/${p.id}`)}>
              <View style={{ flex: 1 }}>
                <View className="flex-row">
                  <Text className="title">{p.name}</Text>
                  <Text className={`tag ${p.status === 1 ? 'tag-green' : 'tag-gray'}`}>{p.status === 1 ? '在售' : '下架'}</Text>
                </View>
                <Text className="meta">¥{p.price} · 分类ID:{p.categoryId} · 已售{p.soldCount}</Text>
              </View>
              <Button className={`btn btn-small ${p.status === 1 ? 'btn-danger' : 'btn-primary'}`} onClick={e => { e.stopPropagation(); toggleStatus(p.id, p.status); }}>{p.status === 1 ? '下架' : '上架'}</Button>
            </View>
          ))}
          {products.length === 0 && <View className="empty"><Text className="icon">📦</Text>暂无商品</View>}
        </>
      )}
    </View>
  )
}
