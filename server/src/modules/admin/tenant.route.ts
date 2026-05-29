import Router from 'koa-router';
import { authMiddleware, requireAuth, requireRole } from '../../middleware/auth';
import { AdminTenantController } from './tenant.controller';

const router = new Router({ prefix: '/api/admin/tenants' });
const controller = new AdminTenantController();

/** 所有租户路由需要 admin 角色 */
router.use(authMiddleware, requireAuth, requireRole('admin'));

router.get('/', controller.list);
router.get('/:id', controller.detail);
router.post('/:id/approve', controller.approve);
router.post('/:id/reject', controller.reject);
router.put('/:id/status', controller.updateStatus);
router.put('/:id/plan', controller.updatePlan);
router.get('/:tenantId/staff', controller.staffList);
router.get('/:tenantId/suppliers', controller.supplierList);
router.post('/:tenantId/suppliers', controller.createSupplier);
router.put('/:tenantId/suppliers/:supplierId', controller.updateSupplier);

export const adminTenantRouter = router;
