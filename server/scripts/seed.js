// Erases EVERYTHING in the database and adds the sample data again.
// Run with: npm run seed -- --yes
import { config } from '../src/config.js';
import { connectDatabase, disconnectDatabase } from '../src/db.js';
import { resetAndSeed } from '../src/lib/seed.js';

if (!config.mongoUri) {
  console.log('No MONGODB_URI set. The temporary database fills itself when you run "npm run dev".');
} else if (!process.argv.includes('--yes')) {
  console.log('This deletes all users, products and orders. To go ahead: npm run seed -- --yes');
} else {
  await connectDatabase();
  await resetAndSeed();
  await disconnectDatabase();
}
