import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service.js';
import { AppError } from '../middleware/error.middleware.js';

export class UserController {
  public static async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const isMe = !req.params.id || req.params.id === 'me';
      const userId = isMe ? req.user?.userId : req.params.id;

      if (!userId) {
        throw new AppError('Authentication required to view this profile', 401, 'UNAUTHORIZED');
      }

      const profile = await UserService.getUserProfile(userId);
      res.json({ success: true, data: profile });
    } catch (err) {
      next(err);
    }
  }

  public static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const updated = await UserService.updateProfile(req.user!.userId, req.body);
      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  }
}
