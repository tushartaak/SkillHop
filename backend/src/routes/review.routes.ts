import { Router } from 'express';
import { ReviewController } from '../controllers/review.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { createReviewSchema } from '../shared/validation/index.js';

const router = Router();

router.post('/', requireAuth, validateBody(createReviewSchema), ReviewController.createReview);
router.get('/users/:id/reviews', ReviewController.getUserReviews);

export default router;
