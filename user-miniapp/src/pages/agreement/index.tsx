import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useRouter } from '@tarojs/taro'
import PageHeader from '../../components/PageHeader'
import './index.scss'

type DocType = 'privacy' | 'terms'

interface ISection {
  h: string
  p: string
}

const PRIVACY: ISection[] = [
  {
    h: '一、我们收集的信息',
    p: '为向你提供在线试衣与购物服务，我们会收集：① 微信登录标识（openid，用于识别你的账号）；② 你主动授权的手机号（用于订单联系与配送）；③ 你为在线试衣主动上传的人像照片；④ 浏览、搜索、下单等操作日志。',
  },
  {
    h: '二、图片与人像的特殊说明',
    p: '在线试衣功能需要你主动上传一张人像照片。该照片仅用于本次试衣效果生成，不会用于人脸识别，不会向第三方共享，也不会作为商品公开展示。你可以随时删除本地照片缓存。若你选择使用预置模特，则无需上传任何照片。',
  },
  {
    h: '三、信息的使用',
    p: '我们仅将上述信息用于：账号登录与身份识别、订单履约与售后、试衣功能实现、保障系统安全与排查故障。不会用于其他目的，也不会向无关第三方出售或非法提供。',
  },
  {
    h: '四、信息存储与保护',
    p: '你的信息存储于中华人民共和国境内。我们采用加密传输、访问控制等措施保护信息安全，存储期限为提供服务所必需的最短期限，超期后予以删除或匿名化处理。',
  },
  {
    h: '五、你的权利',
    p: '你有权查询、更正、删除你的个人信息，或撤回授权。你可以在「我的 → 设置」中注销账号。撤回授权后，部分功能（如在线试衣、订单联系）可能无法使用。',
  },
  {
    h: '六、未成年人保护',
    p: '我们不面向未满 14 周岁的未成年人提供服务。若你是不满 14 周岁的未成年人，请在监护人陪同下阅读本政策并使用本应用。',
  },
  {
    h: '七、联系我们',
    p: '如对本政策有任何疑问，可在「我的 → 联系我们」中反馈，我们将在 15 个工作日内答复。',
  },
]

const TERMS: ISection[] = [
  {
    h: '一、服务内容',
    p: 'ClothesHub 是服装电商多租户平台，为你提供商品浏览、在线试衣、下单购买、配送与售后服务。商品由入驻商家实际提供并承担责任。',
  },
  {
    h: '二、账号规则',
    p: '你应妥善保管账号信息。你授权登录即视为同意本协议，不得从事损害平台或其他用户合法权益的行为。',
  },
  {
    h: '三、商品与价格',
    p: '商品以商家实际展示为准。因拍摄或屏幕差异可能导致色差；商品价格与促销以提交订单时的页面价格为准。',
  },
  {
    h: '四、订单与配送',
    p: '你提交订单后，商家将安排发货。你可在订单详情查看物流状态。因自身原因导致无法配送产生的费用由你承担。',
  },
  {
    h: '五、退换货与售后',
    p: '支持无理由退换货的商品需在签收后 7 日内、且不影响二次销售。因个人喜好、尺码不合等非质量原因退货，往返运费由你承担；因商品质量问题退货，往返运费由商家承担。',
  },
  {
    h: '六、在线试衣说明',
    p: '在线试衣结果由算法基于你上传的照片与商品图生成，为效果示意，与实物存在差异，不构成商品质量承诺。试衣功能免费额度有限，可通过看广告获取更多次数。',
  },
  {
    h: '七、知识产权',
    p: '平台商标、界面、代码及商品图片的知识产权归相应权利人所有，未经许可不得复制、传播或用于商业用途。',
  },
  {
    h: '八、协议更新与终止',
    p: '我们可能适时更新本协议，更新后将在应用内公示。你可随时停止使用并注销账号。',
  },
]

export default function AgreementPage() {
  const router = useRouter()
  const type = (router.params.type === 'terms' ? 'terms' : 'privacy') as DocType
  const isPrivacy = type === 'privacy'
  const sections = isPrivacy ? PRIVACY : TERMS

  return (
    <View className="page agreement-page">
      <PageHeader
        title={isPrivacy ? '隐私政策' : '用户协议'}
        fallbackUrl="/pages/login/index"
      />

      <View className="agreement-card">
        <Text className="agreement-title">
          {isPrivacy ? 'ClothesHub 隐私政策' : 'ClothesHub 用户服务协议'}
        </Text>
        <Text className="agreement-updated">更新日期：2026-10-12</Text>

        <Text className="agreement-lead">
          {isPrivacy
            ? '我们深知个人信息对你的重要性。本政策说明我们如何收集、使用与保护你的信息，以及你可以如何管理它们。'
            : '在开始使用 ClothesHub 前，请仔细阅读本协议。它约定了我们与你之间的权利与义务。'}
        </Text>

        {sections.map((s) => (
          <View className="agreement-section" key={s.h}>
            <Text className="agreement-h">{s.h}</Text>
            <Text className="agreement-p">{s.p}</Text>
          </View>
        ))}

        <View className="agreement-footer">
          <Text className="agreement-footer-text">
            如对本文件有疑问，请联系商家或平台客服。
          </Text>
        </View>
      </View>

      <View className="agreement-spacer" onClick={() => Taro.navigateBack()} />
    </View>
  )
}