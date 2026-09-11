import { Router } from 'express';
import { AvailabilityController } from '../controllers/availability.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { availabilitySchema } from '../shared/validation/index.js';

const router = Router();

router.get('/users/:id/availability', AvailabilityController.getAvailability);
router.get('/users/:id/availability/slots', AvailabilityController.getAvailableSlots);
router.post('/', requireAuth, validateBody(availabilitySchema), AvailabilityController.createAvailability);
router.delete('/:id', requireAuth, AvailabilityController.deleteAvailability);

export default router;
