import { Request, Response, NextFunction } from 'express';
import { ReviewService } from '../services/review.service.js';

export class ReviewController {
  public static async createReview(req: Request, res: Response, next: NextFunction) {
    try {
      const review = await ReviewService.createReview(req.user!.userId, req.body);
      res.status(201).json({ success: true, data: review });
    } catch (err) {
      next(err);
    }
  }

  public static async getUserReviews(req: Request, res: Response, next: NextFunction) {
    try {
      const reviews = await ReviewService.getUserReviews(req.params.id);
      res.json({ success: true, data: reviews });
    } catch (err) {
      next(err);
    }
  }
}
