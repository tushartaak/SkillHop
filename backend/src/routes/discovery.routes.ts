import { Router } from 'express';
import { DiscoveryController } from '../controllers/discovery.controller.js';

const router = Router();

router.get('/', DiscoveryController.discover);

export default router;
