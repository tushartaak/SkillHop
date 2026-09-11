import { Request, Response, NextFunction } from 'express';
import { AvailabilityService } from '../services/availability.service.js';

export class AvailabilityController {
  public static async getAvailability(req: Request, res: Response, next: NextFunction) {
    try {
      const slots = await AvailabilityService.getUserAvailability(req.params.id);
      res.json({ success: true, data: slots });
    } catch (err) {
      next(err);
    }
  }

  public static async getAvailableSlots(req: Request, res: Response, next: NextFunction) {
    try {
      const date = req.query.date as string;
      const slots = await AvailabilityService.getAvailableSlotsForDate(req.params.id, date);
      res.json({ success: true, data: slots });
    } catch (err) {
      next(err);
    }
  }

  public static async createAvailability(req: Request, res: Response, next: NextFunction) {
    try {
      const slot = await AvailabilityService.createOrUpdateAvailability(req.user!.userId, req.body);
      res.status(201).json({ success: true, data: slot });
    } catch (err) {
      next(err);
    }
  }

  public static async deleteAvailability(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AvailabilityService.deleteAvailability(req.user!.userId, req.params.id);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  }
}
