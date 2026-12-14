import { useState, useEffect, useCallback } from 'react'
import { View, Text, Button, Input, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { productService } from '../../services/product.service'
import type { IProduct, ICategory } from '../../types/shared'
import emptyBoxIcon from '../../assets/icons/empty-box.svg'
import { getNavBarPaddingTop, getNavBarRightPadding } from '../../utils/safeArea'
import PageHeader from '../../components/PageHeader';

export default function ProductListPage() {
  const [keyword, setKeyword] = useState('')
  const [statusFilter] = useState<number | ''>('')
  const [catFilter] = useState<number>(0)
  const [categories, setCategories] = useState<ICategory[]>([])
  const [products, setProducts] = useState<IProduct[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page] = useState(1)

  const navigateTo = (url: string) => {
    Taro.navigateTo({ url })
  }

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
      const productList = productRes?.data?.list
      setProducts(Array.isArray(productList) ? productList : [])
      setTotal(productRes?.data?.total || 0)
      if (catRes) {
        const catData = catRes?.data
        setCategories(Array.isArray(catData) ? catData : [])
      }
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
      Taro.showToast({ title: '操作成功', icon: 'success' })
      loadData()
    } catch (err: any) {
      Taro.showToast({ title: err.message || '操作失败', icon: 'none' })
    }
  }

  return (
    <View className="dashboard-container">
      <PageHeader
        title="商品管理"
        subtitle={`共 ${total} 个商品`}
        showBack={false}
        extra={
          <Text className="ph-action" onClick={() => navigateTo('/pages/product/edit')}>+ 新建</Text>
        }
      />

      {/* 搜索栏 */}
      <View className="search-bar" style={{ '--sbh': getNavBarPaddingTop(44), '--sbr': getNavBarRightPadding() }}>
        <Input className="input" placeholder="搜索商品名称/SKU" value={keyword} onInput={e => setKeyword(e.detail.value)} />
      </View>

      {/* 错误提示 */}
      {error && <View className="error-card mb-4"><Text>{error}</Text></View>}

      {/* 商品列表 */}
      {loading ? (
        <View className="loading-container"><Text>加载中...</Text></View>
      ) : (
        <View>
          {products.map(p => (
            <View key={p.id} className="card" onClick={() => navigateTo('/pages/product/detail?id=' + p.id)}>
              <View className="flex-between" style={{ alignItems: 'flex-start' }}>
                <View style={{ flex: 1 }}>
                  <View className="flex-row" style={{ marginBottom: 8 }}>
                    <Text className="list-item-title">{p.name}</Text>
                    <Text className={`tag ${p.status === 1 ? 'tag-success' : 'tag-neutral'}`}>{p.status === 1 ? '在售' : '下架'}</Text>
                  </View>
                  <Text className="list-item-desc">
                    ¥{p.price} · {p.categoryId ? `分类ID:${p.categoryId}` : ''} · 已售{p.soldCount}
                  </Text>
                </View>
                <Button className={`btn btn-sm ${p.status === 1 ? 'btn-danger' : 'btn-primary'}`} onClick={e => { e.stopPropagation(); toggleStatus(p.id, p.status); }}>
                  {p.status === 1 ? '下架' : '上架'}
                </Button>
              </View>
            </View>
          ))}
          {products.length === 0 && (
            <View className="empty-state">
              <Image className="empty-icon" src={emptyBoxIcon} mode="aspectFit" />
              <Text className="empty-title">暂无商品</Text>
              <Text className="empty-desc">点击右上角按钮创建第一个商品</Text>
            </View>
          )}
        </View>
      )}
    </View>
  )
}
