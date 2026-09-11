import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';
import { UserRole } from '../shared/types/index.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { adminAdjustmentSchema } from '../shared/validation/index.js';

const router = Router();

router.use(requireAuth, requireRole(UserRole.ADMIN));

router.get('/metrics', AdminController.getMetrics);
router.get('/users', AdminController.getUsers);
router.get('/ledger', AdminController.getLedger);
router.post('/adjust-balance', validateBody(adminAdjustmentSchema), AdminController.adjustBalance);

export default router;
