import crypto from 'crypto';

/**
 * 微信支付（JSAPI / V2 统一下单）
 *
 * 商户号、API 密钥、AppSecret 全部从环境变量读取；
 * 未配置时 isPayConfigured() 返回 false，接口自动降级为「模拟支付」以便开发联调。
 */

const WECHAT_APPID = process.env.WECHAT_APPID || '';
const WECHAT_MCH_ID = process.env.WECHAT_MCH_ID || '';
const WECHAT_API_KEY = process.env.WECHAT_API_KEY || '';
const WECHAT_NOTIFY_URL = process.env.WECHAT_NOTIFY_URL || '';

/** 是否已配置真实商户号 */
export function isPayConfigured(): boolean {
  return Boolean(WECHAT_APPID && WECHAT_MCH_ID && WECHAT_API_KEY);
}

/** MD5 签名（微信支付 V2：参数名 ASCII 字典序 + key） */
function md5Sign(params: Record<string, string>): string {
  const keys = Object.keys(params).filter((k) => params[k] !== '' && params[k] != null);
  keys.sort();
  const str = keys.map((k) => `${k}=${params[k]}`).join('&') + `&key=${WECHAT_API_KEY}`;
  return crypto.createHash('md5').update(str, 'utf8').digest('hex');
}

/** CDATA 转义：内容中出现 ]]> 时拆分为 ]]]]><![CDATA[> 以避免提前闭合 */
function escapeCdata(value: string): string {
  return value.split(']]>').join(']]]]><![CDATA[>');
}

/** 构造 XML 请求体 */
function toXml(data: Record<string, string>): string {
  const body = Object.keys(data)
    .map((k) => `<${k}><![CDATA[${escapeCdata(data[k])}]]></${k}>`)
    .join('');
  return `<xml>${body}</xml>`;
}

/** 极简 XML 解析：取<key><![CDATA[v]]></key> 或 <key>v</key> */
function parseXml(xml: string): Record<string, string> {
  const out: Record<string, string> = {};
  const re = /<(\w+)>(?:<!\[CDATA\[([\s\S]*?)\]\]>|([\s\S]*?))<\/\1>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml)) !== null) {
    out[m[1]] = (m[2] ?? m[3] ?? '').trim();
  }
  return out;
}

function randomNonce(len = 32): string {
  return crypto.randomBytes(len).toString('hex').slice(0, len);
}

export interface PrepayResult {
  timeStamp: string;
  nonceStr: string;
  package: string;
  signType: 'MD5';
  paySign: string;
}

/**
 * 调用统一下单，返回 wx.requestPayment 所需五参数
 * @param openid 用户 openid（JSAPI 支付必填）
 */
export async function createPrepay(params: {
  openid: string;
  orderNo: string;
  /** 金额，单位：分 */
  totalFee: number;
  description: string;
  clientIp: string;
}): Promise<PrepayResult> {
  if (!isPayConfigured()) {
    throw new Error('微信支付未配置商户号');
  }

  const unifiedParams: Record<string, string> = {
    appid: WECHAT_APPID,
    mch_id: WECHAT_MCH_ID,
    nonce_str: randomNonce(),
    body: params.description,
    out_trade_no: params.orderNo,
    total_fee: String(params.totalFee),
    spbill_create_ip: params.clientIp || '127.0.0.1',
    notify_url: WECHAT_NOTIFY_URL,
    trade_type: 'JSAPI',
    openid: params.openid,
  };
  unifiedParams.sign = md5Sign(unifiedParams);

  const res = await fetch('https://api.mch.weixin.qq.com/pay/unifiedorder', {
    method: 'POST',
    headers: { 'Content-Type': 'text/xml;charset=utf-8' },
    body: toXml(unifiedParams),
  });
  const xml = await res.text();
  const data = parseXml(xml);

  if (data.return_code !== 'SUCCESS' || data.result_code !== 'SUCCESS') {
    throw new Error(`统一下单失败: ${data.errcode || data.return_code} ${data.err_code_des || data.return_msg || ''}`);
  }

  // 组装小程序调起支付所需参数
  const timeStamp = String(Math.floor(Date.now() / 1000));
  const nonceStr = randomNonce();
  const pkg = `prepay_id=${data.prepay_id}`;
  const signParams: Record<string, string> = {
    appId: WECHAT_APPID,
    timeStamp,
    nonceStr,
    package: pkg,
  };
  const paySign = md5Sign(signParams);

  return { timeStamp, nonceStr, package: pkg, signType: 'MD5', paySign };
}

/**
 * 服务端查单核验（前端支付成功后调用，避免前端伪造成功）
 * 返回 true 表示微信侧确认已支付
 */
export async function verifyOrderPaid(outTradeNo: string): Promise<boolean> {
  if (!isPayConfigured()) return false;
  const queryParams: Record<string, string> = {
    appid: WECHAT_APPID,
    mch_id: WECHAT_MCH_ID,
    nonce_str: randomNonce(),
    out_trade_no: outTradeNo,
  };
  queryParams.sign = md5Sign(queryParams);

  const url = `https://api.mch.weixin.qq.com/pay/orderquery?${Object.entries(queryParams)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&')}`;

  const res = await fetch(url);
  const data = parseXml(await res.text());

  // TODO(安全): 暂未校验响应报文的 sign（V2 MD5）。
  // 当前依赖 HTTPS 传输通道保证完整性；若后续需要防中间人伪造响应，
  // 可按同样规则（参数字典序 + key，剔除 sign/sign_type/空值）重算 md5Sign 比对 data.sign。
  return data.result_code === 'SUCCESS' && data.trade_state === 'SUCCESS';
}