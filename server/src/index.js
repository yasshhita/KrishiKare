import { createApp } from './app.js';
import { config } from './config.js';
import { connectDatabase, disconnectDatabase } from './db.js';
import { seedIfEmpty } from './lib/seed.js';

await connectDatabase();
await seedIfEmpty();

const server = createApp().listen(config.port, (error) => {
  if (error) throw error;
  console.log(`KrishiKare API is running on http://localhost:${config.port}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
    server.closeIdleConnections();
  });
}
