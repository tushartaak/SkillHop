import { Router } from 'express';
import { BookingController } from '../controllers/booking.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { createBookingSchema } from '../shared/validation/index.js';

const router = Router();

router.post('/', requireAuth, validateBody(createBookingSchema), BookingController.createBooking);
router.get('/', requireAuth, BookingController.getBookings);
router.get('/:id', requireAuth, BookingController.getBookingById);
router.post('/:id/cancel', requireAuth, BookingController.cancelBooking);

export default router;
