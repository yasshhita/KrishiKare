// Measures the "schema optimisation" claim with real numbers.
// Compares loading one market page from 20,000 products in two designs:
//   before: products store only the farmer's id, and there are no indexes
//   after:  farmer details are copied onto the product, with an index to match
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server-core';

const PRODUCTS = 20000;
const RUNS = 150;
const categories = ['vegetables', 'fruits', 'grains', 'pulses', 'spices', 'dairy'];

const server = await MongoMemoryServer.create({ instance: { storageEngine: 'wiredTiger' } });
const db = (await mongoose.connect(server.getUri('bench'))).connection.db;

const farmers = Array.from({ length: 500 }, (_, i) => ({ _id: new mongoose.Types.ObjectId(), name: `Farmer ${i}`, state: 'Punjab', district: 'Ludhiana' }));
const base = Array.from({ length: PRODUCTS }, (_, i) => ({
  name: `Product ${i}`, category: categories[i % 6], price: 10 + ((i * 37) % 500), active: true,
  description: 'Fresh from the farm. '.repeat(8), createdAt: new Date(1.7e12 + ((i * 7919) % PRODUCTS) * 60000),
}));
const farmerOf = (i) => farmers[(i * 13) % farmers.length];

await db.collection('farmers').insertMany(farmers);
await db.collection('before').insertMany(base.map((p, i) => ({ ...p, farmer: farmerOf(i)._id })));
await db.collection('after').insertMany(base.map((p, i) => ({ ...p, farmer: farmerOf(i) })));
await db.collection('after').createIndex({ active: 1, category: 1, createdAt: -1 });

const queries = {
  before: (category) =>
    db.collection('before').aggregate([
      { $match: { active: true, category } }, { $sort: { createdAt: -1 } }, { $limit: 12 },
      { $lookup: { from: 'farmers', localField: 'farmer', foreignField: '_id', as: 'farmer' } },
    ]).toArray(),
  after: (category) => db.collection('after').find({ active: true, category }).sort({ createdAt: -1 }).limit(12).toArray(),
};

const times = { before: [], after: [] };
for (let run = -20; run < RUNS; run++) {
  for (const name of ['before', 'after']) {
    const start = performance.now();
    await queries[name](categories[Math.abs(run) % 6]);
    if (run >= 0) times[name].push(performance.now() - start); // the first 20 runs are warm-up
  }
}

const median = (list) => list.toSorted((a, b) => a - b)[Math.floor(list.length / 2)];
const [before, after] = [median(times.before), median(times.after)];
console.log(`${PRODUCTS.toLocaleString('en-IN')} products, ${RUNS} runs each, median time for one market page`);
console.log(`before: ${before.toFixed(2)} ms`);
console.log(`after:  ${after.toFixed(2)} ms  (${Math.round((1 - after / before) * 100)}% faster)`);

await mongoose.disconnect();
await server.stop();
