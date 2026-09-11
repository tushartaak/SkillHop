import { MongoMemoryReplSet } from 'mongodb-memory-server';

async function test() {
  console.log('Starting MongoMemoryReplSet...');
  const replSet = await MongoMemoryReplSet.create({
    replSet: { count: 1, name: 'rs0' },
  });
  console.log('URI:', replSet.getUri());
  await replSet.stop();
  console.log('Stopped.');
}

test().catch(console.error);
