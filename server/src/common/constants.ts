/** 常量定义 */

/** 默认分页大小 */
export const DEFAULT_PAGE_SIZE = 10;

/** 最大分页大小 */
export const MAX_PAGE_SIZE = 100;

/** JWT Token 过期时间 */
export const JWT_EXPIRES_IN = '24h';

/** 文件上传最大大小 (5MB) */
export const MAX_FILE_SIZE = 5 * 1024 * 1024;

/** 订单号前缀 */
export const ORDER_PREFIX = 'ORD';

/** POS 订单号前缀 */
export const POS_ORDER_PREFIX = 'POS';

/** 号码牌序号长度 */
export const PLATE_SEQ_LENGTH = 3;

/** 试衣广告奖励次数 */
export const TRYON_AD_REWARD = 1;

/**
 * 「看广告得试衣次数」每日上限（防刷）
 * 服务端无法验证广告真实观看，靠此频次上限兜底，避免被刷穿成本模型。
 * 上限越高越容易被薅，建议结合 eCPM 与单次试衣成本定期调整。
 */
export const TRYON_AD_DAILY_LIMIT = 10;

/** 默认试衣次数 */
export const DEFAULT_TRYON_CREDITS = 3;
