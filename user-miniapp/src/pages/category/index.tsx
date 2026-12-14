import { View, Text, Image } from '@tarojs/components';
import { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { productService } from '../../services/product.service';
import { categoryService, flattenCategoryTree } from '../../services/category.service';
import type { IProduct, ICategory } from '../../types/shared';
import { animalForCategory } from '../../utils/categoryAssets';
import searchIcon from '../../assets/icons/search.svg';
import clockIcon from '../../assets/icons/clock.svg';
import boxIcon from '../../assets/icons/box.svg';
import sparkleIcon from '../../assets/icons/sparkle.svg';
import { getNavBarPaddingTop, getNavBarRightPadding } from '../../utils/safeArea'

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
    <View>
      <View className="search-bar" style={{ '--sbh': getNavBarPaddingTop(44), '--sbr': getNavBarRightPadding(),  padding: '12px' }}>
        <View
          onClick={() => Taro.navigateTo({ url: '/pages/search/index' })}
          style={{ padding: '10px 12px', background: '#f0f0f0', borderRadius: 20, fontSize: 14, color: '#999' }}
        >
          <Image src={searchIcon} className="icon-inline" mode="aspectFit" /><Text>搜索商品</Text>
        </View>
      </View>
      <View style={{ display: 'flex', height: 'calc(100vh - 170px)' }}>
        <View style={{ width: 80, background: '#f8f8f8', overflowY: 'auto' }}>
          {allCategories.map(c => (
            <View
              key={c.id}
              onClick={() => setActiveCat(c.id)}
              style={{
                padding: '14px 8px', textAlign: 'center', fontSize: 13,
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                color: activeCat === c.id ? '#ff4d8f' : '#666',
                background: activeCat === c.id ? '#fff' : 'transparent',
                borderLeft: activeCat === c.id ? '3px solid #ff4d8f' : '3px solid transparent',
              }}
            >
              <View style={{ width: 26, height: 26, borderRadius: '50%', overflow: 'hidden', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Image src={animalForCategory(c.id, c.name)} style={{ width: 26, height: 26 }} mode="aspectFit" />
              </View>
              <Text>{c.name}</Text>
            </View>
          ))}
        </View>
        <View style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
          {loading ? (
            <View className="empty" style={{ padding: 40 }}>
              <View style={{ fontSize: 24 }}><Image src={clockIcon} style={{ width: 24, height: 24 }} mode="aspectFit" /></View>
              <View style={{ marginTop: 8, color: '#999' }}><Text>加载中...</Text></View>
            </View>
          ) : products.length === 0 ? (
            <View className="empty"><View className="icon"><Image src={boxIcon} className="icon-img" mode="aspectFit" /></View><Text>暂无商品</Text></View>
          ) : (
            <View className="product-grid" style={{ gridTemplateColumns: 'repeat(2,1fr)', padding: 0 }}>
              {products.map(p => (
                <View key={p.id} className="product-card" onClick={() => Taro.navigateTo({ url: '/pages/product/detail?id=' + p.id })}>
                  <View className="img-placeholder" style={{ height: 150 }}>{p.tryonEnabled ? <Image src={sparkleIcon} className="icon-img" mode="aspectFit" /> : <Image src={boxIcon} className="icon-img" mode="aspectFit" />}</View>
                  <View className="info">
                    <View className="name"><Text>{p.name}</Text></View>
                    <View className="price-row"><Text className="price">¥{p.price}</Text></View>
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
