import { View, Image, Text } from '@tarojs/components'
import { useState } from 'react'
import { animalForCategory } from '../utils/categoryAssets'
import { resolveImageUrl } from '../utils/image'
import './ProductImage.scss'

interface Props {
  /** 商品主图 URL（相对路径或绝对地址）；为空或加载失败则回退占位 */
  src?: string
  /** 分类 ID，用于选择回退的动物占位 */
  categoryId?: number
  /** 分类名称（优先用名称匹配动物，id 不可靠） */
  categoryName?: string
  alt?: string
  className?: string
}

/**
 * 商品图片组件（糖果新粗野风）
 * - 有图：Image aspectFill 铺满（相对路径自动拼接 API 主机）
 * - 无图/加载失败：纸面底色 + 动物头像 + NO IMAGE 描边文字
 */
export default function ProductImage({ src, categoryId, categoryName, alt, className }: Props) {
  const [failed, setFailed] = useState(false)
  // 服务端相对路径需拼成绝对地址，否则小程序会当包内资源请求导致 404
  const resolved = resolveImageUrl(src)
  const showImage = !!resolved && !failed

  return (
    <View className={`product-image ${className || ''}`}>
      {showImage ? (
        <Image
          className="product-image__img"
          src={resolved}
          mode="aspectFill"
          onError={() => setFailed(true)}
        />
      ) : (
        <View className="product-image__fallback">
          <Image
            className="product-image__animal"
            src={animalForCategory(categoryId, categoryName)}
            mode="aspectFit"
          />
          <Text className="product-image__noimg">{alt || 'NO IMAGE'}</Text>
        </View>
      )}
    </View>
  )
}
