import { Router } from 'express';
import { UserController } from '../controllers/user.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { updateProfileSchema } from '../shared/validation/index.js';

const router = Router();

router.get('/me', requireAuth, UserController.getProfile);
router.patch('/me', requireAuth, validateBody(updateProfileSchema), UserController.updateProfile);
router.get('/:id', UserController.getProfile);

export default router;
