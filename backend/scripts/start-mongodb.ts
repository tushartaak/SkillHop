import { MongoMemoryReplSet } from 'mongodb-memory-server';
import path from 'path';
import fs from 'fs';

const dbPath = path.resolve(process.cwd(), 'data/db');
if (!fs.existsSync(dbPath)) {
  fs.mkdirSync(dbPath, { recursive: true });
}

async function start() {
  console.log('🍃 Starting SkillHop local MongoDB Replica Set on port 27017...');

  const replSet = await MongoMemoryReplSet.create({
    replSet: {
      count: 1,
      name: 'rs0',
      storageEngine: 'wiredTiger',
      dbPath,
    },
    instanceOpts: [
      {
        port: 27017,
        dbPath,
      },
    ],
  });

  const uri = replSet.getUri('skillhop');
  console.log(`✅ MongoDB Replica Set running at: ${uri}`);
  console.log('📌 Data persistence directory: ./data/db');
  console.log('🚀 Press Ctrl+C to stop.');

  process.on('SIGINT', async () => {
    console.log('\n🛑 Stopping MongoDB Replica Set...');
    await replSet.stop();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    console.log('\n🛑 Stopping MongoDB Replica Set...');
    await replSet.stop();
    process.exit(0);
  });
}

start().catch(console.error);
