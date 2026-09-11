import { Request, Response, NextFunction } from 'express';
import { SessionService } from '../services/session.service.js';

export class SessionController {
  public static async startSession(req: Request, res: Response, next: NextFunction) {
    try {
      const session = await SessionService.startSession(req.user!.userId, req.params.id);
      res.json({ success: true, data: session });
    } catch (err) {
      next(err);
    }
  }

  public static async endSession(req: Request, res: Response, next: NextFunction) {
    try {
      const forcedDurationMinutes = req.body.forcedDurationMinutes !== undefined 
        ? Number(req.body.forcedDurationMinutes) 
        : undefined;

      const settled = await SessionService.endAndSettleSession(
        req.user!.userId,
        req.params.id,
        forcedDurationMinutes
      );
      res.json({ success: true, data: settled });
    } catch (err) {
      next(err);
    }
  }

  public static async getSession(req: Request, res: Response, next: NextFunction) {
    try {
      const session = await SessionService.getSessionById(req.user!.userId, req.params.id);
      res.json({ success: true, data: session });
    } catch (err) {
      next(err);
    }
  }
}
