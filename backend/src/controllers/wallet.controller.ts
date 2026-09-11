import { Request, Response, NextFunction } from 'express';
import { WalletService } from '../services/wallet.service.js';

export class WalletController {
  public static async getWallet(req: Request, res: Response, next: NextFunction) {
    try {
      const wallet = await WalletService.getWalletSummary(req.user!.userId);
      res.json({ success: true, data: wallet });
    } catch (err) {
      next(err);
    }
  }

  public static async getLedger(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const history = await WalletService.getLedgerHistory(req.user!.userId, page, limit);
      res.json({ success: true, data: history });
    } catch (err) {
      next(err);
    }
  }
}
