import mongoose from 'mongoose';
import { config } from './config.js';

let memoryServer;

export async function connectDatabase() {
  let uri = config.mongoUri;
  if (!uri) {
    // No database configured: start a temporary one. Its data disappears on exit.
    const { MongoMemoryServer } = await import('mongodb-memory-server-core');
    console.log('No MONGODB_URI set. Starting a temporary database (the first run downloads it)...');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('krishikare');
  }

  await mongoose.connect(uri);
  await Promise.all(Object.values(mongoose.models).map((model) => model.init())); // build indexes
  console.log('Database connected');
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  await memoryServer?.stop();
}
