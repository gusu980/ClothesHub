import Taro from '@tarojs/taro';
import { SUBSCRIBE_TMPL } from '../config/env';

/**
 * 订阅消息
 *
 * 注意：
 * 1. 模板 ID 需在微信公众平台「订阅消息」申请后填入 env.ts；为空时本模块静默跳过。
 * 2. 订阅消息授权必须由用户主动操作触发（如点击「提交订单」），
 *    不能在 onLoad / useEffect 里自动调用，否则会被微信拦截。
 * 3. 用户「拒绝」或「总是保持以上选择」都会返回 reject/ban，需按业务降级。
 */

/** 发起订阅请求；返回已同意的模板 ID 列表 */
export async function requestSubscribe(
  tmplIds: string[],
): Promise<{ accepted: string[]; errMsg: string }> {
  // 过滤掉未配置的模板 ID，避免整次请求失败
  const validIds = tmplIds.filter((id) => Boolean(id && id.trim()));
  if (validIds.length === 0) {
    return { accepted: [], errMsg: '未配置订阅消息模板' };
  }

  try {
    // Taro 4.x 的 Option 类型把 entityIds 标记为必填，但模板 ID 场景无需实体 ID，
    // 传空数组即等价于微信官方「不传 entityIds」的行为，满足类型要求
    const res = await Taro.requestSubscribeMessage({ tmplIds: validIds, entityIds: [] });
    const accepted = validIds.filter((id) => res[id] === 'accept');
    return { accepted, errMsg: 'ok' };
  } catch (err: any) {
    // 用户拒绝 / 基础库不支持 / 频次超限，均不阻断主流程
    return { accepted: [], errMsg: err?.errMsg || 'subscribe failed' };
  }
}

/** 下单后请求「订单发货通知」订阅 */
export function subscribeOrderDelivery(): Promise<{ accepted: string[]; errMsg: string }> {
  return requestSubscribe([SUBSCRIBE_TMPL.ORDER_DELIVERY]);
}