/**
 * 统一从 catch 到的未知错误中提取错误消息。
 * 配合 api.ts 拦截器统一 reject(new Error(message)) 使用。
 */
export function getErrorMessage(err: unknown, fallback = '请求失败'): string {
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}