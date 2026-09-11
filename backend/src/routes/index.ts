import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import skillRoutes from './skill.routes.js';
import discoveryRoutes from './discovery.routes.js';
import availabilityRoutes from './availability.routes.js';
import bookingRoutes from './booking.routes.js';
import sessionRoutes from './session.routes.js';
import walletRoutes from './wallet.routes.js';
import reviewRoutes from './review.routes.js';
import notificationRoutes from './notification.routes.js';
import adminRoutes from './admin.routes.js';

const apiRouter = Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/skills', skillRoutes);
apiRouter.use('/discover', discoveryRoutes);
apiRouter.use('/availability', availabilityRoutes);
apiRouter.use('/bookings', bookingRoutes);
apiRouter.use('/sessions', sessionRoutes);
apiRouter.use('/wallet', walletRoutes);
apiRouter.use('/ledger', walletRoutes);
apiRouter.use('/reviews', reviewRoutes);
apiRouter.use('/notifications', notificationRoutes);
apiRouter.use('/admin', adminRoutes);

// Health check endpoint
apiRouter.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'SkillHop API',
    version: '1.0.0',
  });
});

export default apiRouter;
