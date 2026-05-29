import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from '../common/constants';

/** 分页参数解析结果 */
export interface PaginationParams {
  page: number;
  pageSize: number;
  skip: number;
  take: number;
}

/** 从请求查询参数解析分页
 *  @param query - Koa ctx.query
 *  @returns 标准化后的分页参数
 */
export function parsePagination(query: Record<string, any>): PaginationParams {
  let page = parseInt(query.page as string, 10);
  let pageSize = parseInt(query.pageSize as string, 10);

  if (isNaN(page) || page < 1) {
    page = 1;
  }
  if (isNaN(pageSize) || pageSize < 1) {
    pageSize = DEFAULT_PAGE_SIZE;
  }
  if (pageSize > MAX_PAGE_SIZE) {
    pageSize = MAX_PAGE_SIZE;
  }

  const skip = (page - 1) * pageSize;
  const take = pageSize;

  return { page, pageSize, skip, take };
}
