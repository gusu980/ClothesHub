import { View, Text, Image } from '@tarojs/components';
import { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { productService } from '../../services/product.service';
import { categoryService, flattenCategoryTree } from '../../services/category.service';
import type { IProduct, ICategory } from '../../types/shared';
import { animalForCategory } from '../../utils/categoryAssets';
import ProductImage from '../../components/ProductImage';
import searchIcon from '../../assets/icons/search.svg';
import boxIcon from '../../assets/icons/box.svg';
import { getNavBarPaddingTop, getNavBarRightPadding } from '../../utils/safeArea';

export default function CategoryPage() {
  const [activeCat, setActiveCat] = useState(0);
  const [allCategories, setAllCategories] = useState<ICategory[]>([]);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);

  // 分类用后端真实数据（id 由 DB 自增，硬编码会导致点击后查不到商品）
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await categoryService.getTree();
        const tree = res.data || [];
        setAllCategories(flattenCategoryTree(tree));
        // 默认选中第一个一级分类
        const firstTop = tree[0];
        if (firstTop) setActiveCat(firstTop.id);
      } catch {
        setAllCategories([]);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params: Record<string, unknown> = { page: 1, pageSize: 20 };
        if (activeCat) params.categoryId = activeCat;
        const res = await productService.getList(params as any);
        setProducts(res.data.list);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [activeCat]);

  return (
    <View className="page">
      {/* 顶部全局搜索栏（与首页同款 search-bar-inner 样式） */}
      <View className="search-bar" style={{ '--sbh': getNavBarPaddingTop(44), '--sbr': getNavBarRightPadding() }}>
        <View
          className="search-bar-inner"
          onClick={() => Taro.navigateTo({ url: '/pages/search/index' })}
        >
          <Image src={searchIcon} className="search-bar-icon" mode="aspectFit" style={{ width: 18, height: 18 }} />
          <Text className="search-bar-placeholder">搜索商品</Text>
        </View>
      </View>
      <View style={{ display: 'flex', height: 'calc(100vh - 170px)' }}>
        <View style={{ width: 80, background: 'var(--color-bg)', overflowY: 'auto' }}>
          {allCategories.map(c => (
            <View
              key={c.id}
              onClick={() => setActiveCat(c.id)}
              style={{
                padding: '14px 8px', textAlign: 'center', fontSize: 13,
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                color: activeCat === c.id ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                background: activeCat === c.id ? 'var(--color-surface)' : 'transparent',
                borderLeft: activeCat === c.id ? '3px solid var(--color-primary)' : '3px solid transparent',
              }}
            >
              <View style={{ width: 26, height: 26, borderRadius: '50%', overflow: 'hidden', background: 'var(--color-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Image src={animalForCategory(c.id, c.name)} style={{ width: 26, height: 26 }} mode="aspectFit" />
              </View>
              <Text>{c.name}</Text>
            </View>
          ))}
        </View>
        <View style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
          {loading ? (
            <View className="loading-state" style={{ padding: 'var(--space-8) var(--space-4)' }}>
              <View className="loading-spinner" />
              <Text className="loading-text">加载中...</Text>
            </View>
          ) : products.length === 0 ? (
            <View className="empty-state">
              <View className="empty-state-icon"><Image src={boxIcon} className="empty-state-img" mode="aspectFit" /></View>
              <Text className="empty-state-title">暂无商品</Text>
              <Text className="empty-state-desc">换个分类看看吧</Text>
            </View>
          ) : (
            <View className="product-grid" style={{ gridTemplateColumns: 'repeat(2,1fr)', padding: 0 }}>
              {products.map(p => (
                <View key={p.id} className="product-card" onClick={() => Taro.navigateTo({ url: '/pages/product/detail?id=' + p.id })}>
                  <View className="product-card-img">
                    <ProductImage src={p.mainImage} categoryId={p.categoryId} categoryName={p.category?.name} />
                  </View>
                  <View className="product-card-info">
                    <Text className="product-card-name">{p.name}</Text>
                    <View className="product-card-price-row">
                      <Text className="product-card-price">¥{p.price}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </View>
    </View>
  );
}