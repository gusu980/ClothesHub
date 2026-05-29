/** 业务错误类 */
export class BusinessError extends Error {
  public code: number;

  constructor(message: string, code: number = 400) {
    super(message);
    this.name = 'BusinessError';
    this.code = code;
  }
}
