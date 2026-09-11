import { Request, Response, NextFunction } from 'express';
import { AdminService } from '../services/admin.service.js';
import { LedgerService } from '../services/ledger.service.js';
import { withTransaction } from '../config/database.js';

export class AdminController {
  public static async getMetrics(req: Request, res: Response, next: NextFunction) {
    try {
      const metrics = await AdminService.getPlatformMetrics();
      res.json({ success: true, data: metrics });
    } catch (err) {
      next(err);
    }
  }

  public static async getUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const result = await AdminService.getAllUsers(page, limit);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  }

  public static async getLedger(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 30;
      const result = await AdminService.getAllLedger(page, limit);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  }

  public static async adjustBalance(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, amount, description } = req.body;
      const result = await withTransaction(async (session) => {
        return await LedgerService.recordAdminAdjustment(session, userId, amount, description);
      });
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  }
}
