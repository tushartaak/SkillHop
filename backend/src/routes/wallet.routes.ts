import { Router } from 'express';
import { WalletController } from '../controllers/wallet.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', requireAuth, WalletController.getWallet);
router.get('/ledger', requireAuth, WalletController.getLedger);

export default router;
