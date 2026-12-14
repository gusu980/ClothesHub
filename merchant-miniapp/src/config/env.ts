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

/** 商家端 API 基地址 */
export const MERCHANT_API_BASE = `${API_HOST}/api/merchant`;

/**
 * 订阅消息模板 ID
 * 在微信公众平台「订阅消息」页面申请后填入；为空时前端静默跳过订阅请求。
 * 订阅封装见 src/utils/subscribe.ts（subscribeNewOrder）。
 */
export const SUBSCRIBE_TMPL = {
  /** 新订单提醒（商家端）——预留：待产品确定订阅入口后在用户点击事件中调用 subscribeNewOrder() */
  NEW_ORDER: '',
} as const;