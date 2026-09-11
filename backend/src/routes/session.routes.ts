import { Router } from 'express';
import { SessionController } from '../controllers/session.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/:id/start', requireAuth, SessionController.startSession);
router.post('/:id/end', requireAuth, SessionController.endSession);
router.get('/:id', requireAuth, SessionController.getSession);

export default router;
