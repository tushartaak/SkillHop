import { Request, Response, NextFunction } from 'express';
import { BookingService } from '../services/booking.service.js';

export class BookingController {
  public static async createBooking(req: Request, res: Response, next: NextFunction) {
    try {
      const booking = await BookingService.createBooking(req.user!.userId, req.body);
      res.status(201).json({ success: true, data: booking });
    } catch (err) {
      next(err);
    }
  }

  public static async getBookings(req: Request, res: Response, next: NextFunction) {
    try {
      const filter = req.query.filter as 'upcoming' | 'active' | 'completed' | 'cancelled' | undefined;
      const bookings = await BookingService.getUserBookings(req.user!.userId, filter);
      res.json({ success: true, data: bookings });
    } catch (err) {
      next(err);
    }
  }

  public static async getBookingById(req: Request, res: Response, next: NextFunction) {
    try {
      const booking = await BookingService.getBookingById(req.user!.userId, req.params.id);
      res.json({ success: true, data: booking });
    } catch (err) {
      next(err);
    }
  }

  public static async cancelBooking(req: Request, res: Response, next: NextFunction) {
    try {
      const { reason } = req.body as { reason?: string };
      const cancelled = await BookingService.cancelBooking(req.user!.userId, req.params.id, reason);
      res.json({ success: true, data: cancelled });
    } catch (err) {
      next(err);
    }
  }
}
