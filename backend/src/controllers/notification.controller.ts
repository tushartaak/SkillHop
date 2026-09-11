import { Request, Response, NextFunction } from 'express';
import { NotificationService } from '../services/notification.service.js';

export class NotificationController {
  public static async getNotifications(req: Request, res: Response, next: NextFunction) {
    try {
      const notifications = await NotificationService.getUserNotifications(req.user!.userId);
      res.json({ success: true, data: notifications });
    } catch (err) {
      next(err);
    }
  }

  public static async markRead(req: Request, res: Response, next: NextFunction) {
    try {
      await NotificationService.markAsRead(req.user!.userId, req.params.id);
      res.json({ success: true, data: { message: 'Notification marked as read.' } });
    } catch (err) {
      next(err);
    }
  }

  public static async markAllRead(req: Request, res: Response, next: NextFunction) {
    try {
      await NotificationService.markAllAsRead(req.user!.userId);
      res.json({ success: true, data: { message: 'All notifications marked as read.' } });
    } catch (err) {
      next(err);
    }
  }
}
