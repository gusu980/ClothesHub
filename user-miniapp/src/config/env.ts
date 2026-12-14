/**
 * 运行环境配置（构建期注入，由 config/index.ts 的 defineConstants 提供）
 *
 * - 开发环境(__APP_ENV__ = 'dev')：指向本地后端 http://localhost:3000
 *   微信开发者工具需勾选「详情 → 本地设置 → 不校验合法域名」才能联调。
 * - 生产环境(__APP_ENV__ = 'prod')：必须为 HTTPS 域名，且需在微信公众平台
 *   「开发 → 开发管理 → 开发设置 → 服务器域名」把该域名加入 request 合法域名。
 *
 * 打包命令：
 *   开发：npx taro build --type weapp --env dev
 *   生产：API_HOST=https://api.example.com APP_ENV=prod npx taro build --type weapp
 */

// defineConstants 注入的全局常量
declare const __API_HOST__: string;
declare const __APP_ENV__: string;

export const APP_ENV = __APP_ENV__;
export const IS_DEV = APP_ENV !== 'prod';

/** API 主机根地址（不含 /api/<端> 前缀） */
export const API_HOST = __API_HOST__;

/** 用户端 API 基地址 */
export const USER_API_BASE = `${API_HOST}/api/user`;

/**
 * 订阅消息模板 ID
 * 在微信公众平台「订阅消息」页面申请后填入；为空时前端静默跳过订阅请求。
 */
export const SUBSCRIBE_TMPL = {
  /** 订单发货通知 */
  ORDER_DELIVERY: '',
} as const;

// 注：是否走真实微信支付由服务端根据商户号配置决定（/orders/:id/pay 返回
// mode='prepay' 真实调起 / mode='mock' 模拟成功），前端无需此开关，已移除。

/**
 * 激励视频广告位 ID
 * 需先满足流量主开通条件（累计 UV ≥ 1000），再在「流量主 → 广告位管理」创建激励视频广告位。
 * 为空时前端不会调起广告，仅发放额度（开发环境降级）。
 */
export const REWARDED_AD_UNIT_ID = '';