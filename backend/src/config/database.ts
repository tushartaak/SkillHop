import mongoose from 'mongoose';
import { ENV } from './env.js';
import { logger } from '../utils/logger.js';

let isConnecting = false;
let embeddedReplSet: any = null;

function setupListeners() {
  mongoose.connection.on('error', (err) => {
    logger.error('MongoDB connection error:', err);
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected.');
  });
}

export async function connectDatabase(): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (isConnecting) {
    while (isConnecting) {
      await new Promise((r) => setTimeout(r, 100));
    }
    return mongoose;
  }

  try {
    isConnecting = true;
    logger.info(`🔌 Connecting to MongoDB: ${ENV.MONGODB_URI.replace(/:[^:@]+@/, ':***@')}`);

    try {
      const conn = await mongoose.connect(ENV.MONGODB_URI, {
        autoIndex: true,
        serverSelectionTimeoutMS: 10000,
      });

      logger.info(`✅ MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
      setupListeners();
      return conn;
    } catch (primaryErr: any) {
      // If connecting to local mongo failed, spin up local embedded replica set in dev/test
      const isLocal =
        ENV.MONGODB_URI.includes('127.0.0.1') || ENV.MONGODB_URI.includes('localhost');

      if (isLocal && ENV.NODE_ENV !== 'production') {
        logger.info('⚠️ Local MongoDB daemon not running. Launching local replica set instance...');
        const { MongoMemoryReplSet } = await import('mongodb-memory-server');
        const path = await import('path');
        const fs = await import('fs');

        const dbPath = path.resolve(process.cwd(), 'data/db');
        if (!fs.existsSync(dbPath)) {
          fs.mkdirSync(dbPath, { recursive: true });
        }

        try {
          embeddedReplSet = await MongoMemoryReplSet.create({
            replSet: {
              count: 1,
              name: 'rs0',
              storageEngine: 'wiredTiger',
            },
            instanceOpts: [
              {
                port: 27017,
                dbPath,
              },
            ],
          });
        } catch {
          // If port 27017 is busy or restricted, let MongoMemoryReplSet choose an available port
          embeddedReplSet = await MongoMemoryReplSet.create({
            replSet: {
              count: 1,
              name: 'rs0',
            },
          });
        }

        const uri = embeddedReplSet.getUri('skillhop');
        logger.info(`✅ Local MongoDB Replica Set running at: ${uri}`);

        const conn = await mongoose.connect(uri, {
          autoIndex: true,
          serverSelectionTimeoutMS: 5000,
        });

        logger.info('✅ Connected to local MongoDB replica set.');
        setupListeners();
        return conn;
      }

      throw primaryErr;
    }
  } catch (error) {
    logger.error('Failed to connect to MongoDB', error);
    throw error;
  } finally {
    isConnecting = false;
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info('MongoDB connection closed.');
  }

  if (embeddedReplSet) {
    await embeddedReplSet.stop();
    embeddedReplSet = null;
    logger.info('Local MongoDB replica set stopped.');
  }
}

/**
 * Runs an atomic operation inside a MongoDB transaction session.
 * Supports replica set environments (Atlas, Docker rs0, MongoMemoryReplSet).
 * If standalone MongoDB is detected, gracefully falls back to non-transactional execution.
 */
export async function withTransaction<T>(
  fn: (session?: mongoose.ClientSession) => Promise<T>
): Promise<T> {
  let session: mongoose.ClientSession | null = null;

  try {
    session = await mongoose.startSession();
    session.startTransaction();

    const result = await fn(session);
    await session.commitTransaction();
    return result;
  } catch (err: any) {
    if (session && session.inTransaction()) {
      await session.abortTransaction();
    }

    // Handle standalone non-replica-set MongoDB gracefully for dev environments
    if (
      err?.message?.includes('replica set member or mongos') ||
      err?.codeName === 'IllegalOperation'
    ) {
      logger.warn(
        'MongoDB standalone detected (transactions require a replica set). Executing without transaction block.'
      );
      return await fn(undefined);
    }

    throw err;
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}
