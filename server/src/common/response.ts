/** 统一响应工具函数 */

/** 成功响应 */
export function ok<T>(data: T, message = 'success'): { code: number; data: T; message: string } {
  return { code: 0, data, message };
}

/** 列表分页响应 */
export function list<T>(
  items: T[],
  total: number,
  page: number,
  pageSize: number,
): { code: number; data: { list: T[]; total: number; page: number; pageSize: number }; message: string } {
  return {
    code: 0,
    data: { list: items, total, page, pageSize },
    message: 'success',
  };
}

/** 错误响应 */
export function err(message: string, code = 500): { code: number; data: null; message: string } {
  return { code, data: null, message };
}
