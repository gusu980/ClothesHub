/** 登录请求 - 管理员 */
export interface IAdminLoginPayload {
  username: string;
  password: string;
}

/** 登录请求 - 商家 */
export interface IMerchantLoginPayload {
  tenantId: string;
  password: string;
}

/** 登录请求 - 用户 */
export interface IUserLoginPayload {
  phone: string;
  password?: string;
}

/** 登录响应 - 管理员 */
export interface IAdminLoginResult {
  token: string;
  admin: {
    id: number;
    username: string;
    name: string;
    role: string;
  };
}

/** 登录响应 - 商家 */
export interface IMerchantLoginResult {
  token: string;
  tenant: {
    id: string;
    name: string;
    logo: string | null;
    status: number;
    plan: string;
  };
}

/** 登录响应 - 用户 */
export interface IUserLoginResult {
  token: string;
  user: {
    id: number;
    nickname?: string;
    phone?: string;
    tryonCredits: number;
    membership: string;
  };
}

/** JWT Token Payload */
export interface ITokenPayload {
  id: number | string;
  role: 'admin' | 'merchant' | 'user';
  tenantId?: string;
  iat: number;
  exp: number;
}
