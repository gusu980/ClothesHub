/**
 * 分类 → 视觉资源映射（糖果新粗野风）
 *
 * ⚠️ 重要：分类 id 由数据库自增生成（当前为 21~30），**不可硬编码**。
 * 因此这里改为按分类**名称关键词**匹配，兼容一级分类与二级子分类。
 * v7 定档映射：童装=蓝象、裙装=橙狐、裤装=黑白猫、外套=棕熊、上衣=粉兔。
 *
 * - 动物头像：用户提供的原图像素裁切（严禁手绘），256×256 PNG（保留 alpha）
 * - 示例服饰图：真实照片级渲染（JPEG q80，无透明通道）
 */
import anmElephant from '../assets/animals/anm-elephant.png'
import anmFox from '../assets/animals/anm-fox.png'
import anmCatBw from '../assets/animals/anm-cat-bw.png'
import anmBear from '../assets/animals/anm-bear.png'
import anmRabbit from '../assets/animals/anm-rabbit.png'

import clothesKids from '../assets/clothes/clothes-kids.jpg'
import clothesDress from '../assets/clothes/clothes-dress.jpg'
import clothesJeans from '../assets/clothes/clothes-jeans.jpg'
import clothesCoat from '../assets/clothes/clothes-coat.jpg'
import clothesSweater from '../assets/clothes/clothes-sweater.jpg'

/** 关键词规则：按顺序匹配，命中即返回（顺序 = 优先级，先具体后笼统） */
interface IRule {
  keywords: string[]
  animal: string
  clothes?: string
}

const RULES: IRule[] = [
  { keywords: ['裙'], animal: anmFox, clothes: clothesDress },
  { keywords: ['裤'], animal: anmCatBw, clothes: clothesJeans },
  { keywords: ['外套', '大衣', '羽绒', '风衣', '夹克', '披风'], animal: anmBear, clothes: clothesCoat },
  { keywords: ['上衣', '上装', 'T恤', '衬衫', '毛衫', '毛衣', '背心', '卫衣', '打底'], animal: anmRabbit, clothes: clothesSweater },
  { keywords: ['童装', '童', '儿童', '宝宝', '婴儿', '岁', '连体', '爬服', '卡通', '运动'], animal: anmElephant, clothes: clothesKids },
  { keywords: ['配饰', '女装'], animal: anmRabbit, clothes: clothesSweater },
]

/** 默认兜底（粉兔） */
const DEFAULT_ANIMAL = anmRabbit

function match(name?: string): IRule | undefined {
  if (!name) return undefined
  return RULES.find((r) => r.keywords.some((k) => name.includes(k)))
}

/** 按分类名取动物图 */
export function animalForCategoryName(name?: string): string {
  return match(name)?.animal || DEFAULT_ANIMAL
}

/** 按分类名取示例服饰图 */
export function sampleClothesForCategoryName(name?: string): string | undefined {
  return match(name)?.clothes
}

/**
 * 兼容旧调用：优先用分类名匹配；无名称时回退到 id 映射
 * @param catId 分类 id
 * @param name  分类名称（推荐传入）
 */
export function animalForCategory(catId?: number, name?: string): string {
  if (name) return animalForCategoryName(name)
  return LEGACY_ANIMAL_BY_ID[catId as number] || DEFAULT_ANIMAL
}

/** 兼容旧调用 */
export function sampleClothesForCategory(catId?: number, name?: string): string | undefined {
  if (name) return sampleClothesForCategoryName(name)
  return LEGACY_CLOTHES_BY_ID[catId as number]
}

/**
 * 历史 id 映射（仅兜底用）
 * 对应语义：1 童装 / 2 裙装 / 3 裤装 / 4 外套 / 5 上衣
 */
export const LEGACY_ANIMAL_BY_ID: Record<number, string> = {
  1: anmElephant,
  2: anmFox,
  3: anmCatBw,
  4: anmBear,
  5: anmRabbit,
}

export const LEGACY_CLOTHES_BY_ID: Record<number, string> = {
  1: clothesKids,
  2: clothesDress,
  3: clothesJeans,
  4: clothesCoat,
  5: clothesSweater,
}
