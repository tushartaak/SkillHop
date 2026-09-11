import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { app } from './app.js';
import { ENV } from './config/env.js';
import { setupSocketIO } from './sockets/index.js';
import { logger } from './utils/logger.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';

const server = http.createServer(app);

// Initialize Socket.IO with CORS
const io = new SocketIOServer(server, {
  cors: {
    origin: (origin, callback) => {
      callback(null, true);
    },
    credentials: true,
  },
  pingTimeout: 30000,
  pingInterval: 10000,
});

setupSocketIO(io);

async function startServer() {
  try {
    await connectDatabase();

    server.listen(ENV.PORT, () => {
      logger.info(`🚀 SkillHop Backend Server running on port ${ENV.PORT}`);
      logger.info(`🍃 MongoDB connected: ${ENV.MONGODB_URI.replace(/:[^:@]+@/, ':***@')}`);
    });
  } catch (err) {
    logger.error('Failed to start server due to database connection error:', err);
    process.exit(1);
  }
}

// Graceful shutdown handling
const shutdown = async () => {
  logger.info('Shutting down server gracefully...');
  server.close(async () => {
    await disconnectDatabase();
    logger.info('Database disconnected. Exit.');
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startServer();
