import { View, Text, Image } from '@tarojs/components'
import { useState, useEffect } from 'react'
import Taro from '@tarojs/taro'
import { homeService } from '../../services/home.service'
import { productService } from '../../services/product.service'
import type { IProduct, IHomeData } from '../../types/shared'
import { navigateSmart, switchToTab } from '../../utils/tabNav'
import { animalForCategory, sampleClothesForCategory } from '../../utils/categoryAssets'
import ProductImage from '../../components/ProductImage'
import chevronIcon from '../../assets/icons/chevron-right.svg'
import { useShare } from '../../utils/share'
import searchIcon from '../../assets/icons/search.svg'
import { getNavBarPaddingTop, getNavBarRightPadding } from '../../utils/safeArea'

interface HomeCategory { id: number; name: string }

/**
 * 首页接口返回类型（user-miniapp 局部扩展）
 *
 * 服务端 /api/user/home 实际返回 { banners, categories, recommendProducts }
 * （见 server/src/modules/user/home.controller.ts），其中 categories 尚未同步到
 * shared 包的 IHomeData（shared 为只读共享契约）。此处在用到处做局部类型扩展，
 * 与 shared 的 IHomeData 兼容，服务端补契约后可移除。
 */
type HomeDataWithCategories = IHomeData & {
  categories?: { id: number; name: string }[]
}

/** 兜底分类（接口不可用时展示用；真实 id 由后端自增，勿依赖这里的 id） */
const DEFAULT_CATEGORIES: HomeCategory[] = [
  { id: 1, name: '童装' },
  { id: 2, name: '裙装' },
  { id: 3, name: '裤装' },
  { id: 4, name: '外套' },
  { id: 5, name: '上衣' },
]

export default function HomePage() {
  const [banners, setBanners] = useState<{ id: number; title: string }[]>([])
  const [hotProducts, setHotProducts] = useState<IProduct[]>([])
  const [newProducts, setNewProducts] = useState<IProduct[]>([])
  const [categories, setCategories] = useState<HomeCategory[]>(DEFAULT_CATEGORIES)
  const [loading, setLoading] = useState(true)

  /** 分享首页 */
  useShare(() => ({
    title: 'ClothesHub 服装电商 · 一件试出你的风格',
    path: '/pages/home/index',
    imageUrl: hotProducts[0]?.mainImage,
  }))

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await homeService.getData()
        const data = res.data as HomeDataWithCategories
        setBanners(data.banners || [])
        // 分类用后端真实数据（id 由 DB 自增，硬编码会导致点击后查不到商品）
        if (data.categories && data.categories.length > 0) {
          setCategories(data.categories.map((c) => ({ id: c.id, name: c.name })))
        }
        const products = data.recommendProducts || data.hotProducts || []
        setHotProducts(products.slice(0, 4))
        setNewProducts(products.slice(4, 8))
      } catch (err) {
        console.error('[home] 首页数据加载失败', err)
        try {
          const hotRes = await productService.getList({ page: 1, pageSize: 4 })
          setHotProducts(hotRes.data?.list || [])
          const newRes = await productService.getList({ page: 2, pageSize: 4 })
          setNewProducts(newRes.data?.list || [])
        } catch (err2) {
          // 兜底接口也失败：保留兜底分类/空列表，仅记录日志，避免无操作弹 toast 打扰用户
          console.error('[home] 商品兜底加载失败', err2)
          Taro.showToast({ title: '数据加载失败，下拉刷新重试', icon: 'none' })
        }
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const navigateTo = (url: string) => navigateSmart(url)

  const renderProductCard = (p: IProduct) => (
    <View key={p.id} className="product-card" onClick={() => navigateTo(`/pages/product/detail?id=${p.id}`)}>
      <View className="product-card-img">
        <ProductImage
          src={p.mainImage || sampleClothesForCategory(p.categoryId, p.category?.name)}
          categoryId={p.categoryId}
          categoryName={p.category?.name}
        />
        {p.soldCount > 200 && <View className="product-card-badge"><Text>热销</Text></View>}
      </View>
      <View className="product-card-info">
        <Text className="product-card-name">{p.name}</Text>
        <View className="product-card-price-row">
          <Text className="product-card-price">¥{p.price}</Text>
          {p.originalPrice && <Text className="product-card-original">¥{p.originalPrice}</Text>}
        </View>
        <Text className="product-card-sold">已售{p.soldCount}</Text>
      </View>
    </View>
  )

  return (
    <View className="page">
      {/* Search bar */}
      <View className="search-bar" style={{ '--sbh': getNavBarPaddingTop(44), '--sbr': getNavBarRightPadding() }} onClick={() => navigateTo('/pages/search/index')}>
        <View className="search-bar-inner">
          <Image className="search-bar-icon" src={searchIcon} mode="aspectFit" style={{ width: 18, height: 18 }} />
          <Text className="search-bar-placeholder">搜索商品</Text>
        </View>
      </View>

      {loading ? (
        <View className="loading-state">
          <View className="loading-spinner" />
          <Text className="loading-text">加载中...</Text>
        </View>
      ) : (
        <>
          {/* Banner */}
          <View className="banner-section">
            <View className="banner" onClick={() => navigateTo('/pages/activity/index')}>
              <Text className="banner-eyebrow">限时特惠</Text>
              <Text className="banner-title">{banners[0]?.title || '618年中大促'}</Text>
              <Text className="banner-subtitle">全场精选，限时折扣</Text>
            </View>
          </View>

          {/* Category navigation（动物胶囊） */}
          <View className="section">
            <View className="section-header">
              <Text className="section-title">分类</Text>
            </View>
            <View className="cat-scroll">
              {categories.map((c) => (
                <View
                  key={c.id}
                  className="cat-pill"
                  onClick={() => navigateTo(`/pages/product/list?categoryId=${c.id}`)}
                >
                  <Image className="cat-avatar" src={animalForCategory(c.id, c.name)} mode="aspectFit" />
                  <Text className="cat-txt">{c.name}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Hot products */}
          <View className="section">
            <View className="section-header">
              <View className="flex-row gap-2">
                <Text className="section-title">热销爆款</Text>
                <Text className="tag tag-primary">HOT</Text>
              </View>
              <View className="flex-row gap-1" onClick={() => switchToTab('/pages/product/list')}>
                <Text className="section-more">查看全部</Text>
                <Image src={chevronIcon} className="chevron" mode="aspectFit" />
              </View>
            </View>
            <View className="product-grid">
              {hotProducts.map((p) => renderProductCard(p))}
            </View>
          </View>

          {/* New arrivals */}
          <View className="section">
            <View className="section-header">
              <View className="flex-row gap-2">
                <Text className="section-title">新品上架</Text>
                <Text className="tag tag-accent">NEW</Text>
              </View>
            </View>
            <View className="product-grid">
              {newProducts.map((p) => renderProductCard(p))}
            </View>
          </View>
        </>
      )}
    </View>
  )
}
