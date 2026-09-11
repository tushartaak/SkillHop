import { Notification } from '../models/index.js';

export class NotificationService {
  public static async getUserNotifications(userId: string) {
    return await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(30);
  }

  public static async markAsRead(userId: string, notificationId: string) {
    return await Notification.updateMany(
      { _id: notificationId, userId },
      { isRead: true }
    );
  }

  public static async markAllAsRead(userId: string) {
    return await Notification.updateMany(
      { userId, isRead: false },
      { isRead: true }
    );
  }
}
