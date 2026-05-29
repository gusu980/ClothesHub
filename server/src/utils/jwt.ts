import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { JWT_EXPIRES_IN } from '../common/constants';

/** JWT Token Payload 类型 */
interface JwtPayload {
  id: number | string;
  role: 'admin' | 'merchant' | 'user';
  tenantId?: string;
}

/** 签发 JWT Token */
export function sign(payload: JwtPayload, expiresIn: string = JWT_EXPIRES_IN): string {
  const options: SignOptions = { expiresIn: expiresIn as any };
  return jwt.sign(payload, env.JWT_SECRET, options);
}

/** 验证 JWT Token */
export function verify(token: string): JwtPayload & { iat: number; exp: number } {
  return jwt.verify(token, env.JWT_SECRET) as JwtPayload & { iat: number; exp: number };
}

/** 解码 JWT Token（不验证签名，用于调试） */
export function decode(token: string): JwtPayload | null {
  const decoded = jwt.decode(token);
  return decoded as JwtPayload | null;
}
