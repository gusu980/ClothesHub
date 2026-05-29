import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

/** 密码哈希 */
export async function hash(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/** 密码校验 */
export async function compare(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}
