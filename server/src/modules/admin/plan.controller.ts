import Koa from 'koa';
import { ok } from '../../common/response';

/** 套餐定义 */
const PLANS = [
  {
    key: 'free',
    name: '基础版',
    price: 0,
    maxProducts: 50,
    maxStaff: 3,
    features: ['基础商品管理', '订单管理', '库存管理'],
  },
  {
    key: 'standard',
    name: '专业版',
    price: 299,
    maxProducts: 500,
    maxStaff: 10,
    features: ['基础商品管理', '订单管理', '库存管理', '数据分析', '广告管理', '优惠券'],
  },
  {
    key: 'premium',
    name: '旗舰版',
    price: 999,
    maxProducts: -1,
    maxStaff: -1,
    features: ['全部专业版功能', '无限商品', '无限员工', 'AI 试衣', 'POS 收银', '专属客服'],
  },
];

/** 管理员-套餐管理控制器 */
export class AdminPlanController {
  /** GET /api/admin/plans */
  list: Koa.Middleware = async (ctx) => {
    ctx.body = ok(PLANS);
  };
}
