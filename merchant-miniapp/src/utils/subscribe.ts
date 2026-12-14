import Taro from '@tarojs/taro';
import { SUBSCRIBE_TMPL } from '../config/env';

/**
 * 订阅消息（商家端）
 *
 * 注意：
 * 1. 模板 ID 需在微信公众平台「订阅消息」申请后填入 src/config/env.ts 的 SUBSCRIBE_TMPL；
 *    为空时本模块静默跳过（模板未配置视为功能预留）。
 * 2. 订阅消息授权必须由用户主动操作触发（如点击按钮），
 *    不能在 onLoad / useEffect 里自动调用，否则会被微信拦截。
 * 3. 用户「拒绝」或「总是保持以上选择」都会返回 reject/ban，调用方按业务降级即可。
 *
 * TODO: 商家端目前暂无明确的"新订单提醒"订阅调用点
 *       （新订单由服务端推送，商家侧缺少一个用户主动触发的时机）。
 *       待产品确定入口（如设置页开启提醒开关）后，在点击事件中调用 subscribeNewOrder()。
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
    // Taro 4.x 的 Option 类型要求 alipay 的 entityIds，weapp 实际只需 tmplIds，故做类型断言
    const res = await Taro.requestSubscribeMessage({ tmplIds: validIds } as any);
    const accepted = validIds.filter((id) => res[id] === 'accept');
    return { accepted, errMsg: 'ok' };
  } catch (err: any) {
    // 用户拒绝 / 基础库不支持 / 频次超限，均不阻断主流程
    return { accepted: [], errMsg: err?.errMsg || 'subscribe failed' };
  }
}

/** 请求「商家新订单提醒」订阅（模板未配置时静默跳过） */
export function subscribeNewOrder(): Promise<{ accepted: string[]; errMsg: string }> {
  return requestSubscribe([SUBSCRIBE_TMPL.NEW_ORDER]);
}