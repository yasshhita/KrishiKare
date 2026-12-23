// Fills an empty database with sample people, produce, machines and orders.
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { INSURANCE_PLANS } from '../constants.js';
import { Equipment } from '../models/Equipment.js';
import { Order } from '../models/Order.js';
import { Policy } from '../models/Policy.js';
import { Product } from '../models/Product.js';
import { Rental } from '../models/Rental.js';
import { Review } from '../models/Review.js';
import { User } from '../models/User.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const daysAgo = (n) => new Date(Date.now() - n * DAY_MS);
const dayFromToday = (n) => new Date(new Date(Date.now() + n * DAY_MS).toISOString().slice(0, 10));
const copyOf = ({ _id, name, state, district }) => ({ _id, name, state, district });

const PEOPLE = [
  // key, name, role, district, state, demo login?
  ['ramesh', 'Ramesh Patil', 'farmer', 'Nashik', 'Maharashtra', true],
  ['ananya', 'Ananya Rao', 'buyer', 'Chennai', 'Tamil Nadu', true],
  ['admin', 'KrishiKare Admin', 'admin', 'Chennai', 'Tamil Nadu', true],
  ['gurpreet', 'Gurpreet Singh', 'farmer', 'Ludhiana', 'Punjab'],
  ['lakshmi', 'Lakshmi Devi', 'farmer', 'Guntur', 'Andhra Pradesh'],
  ['murugan', 'Murugan Selvam', 'farmer', 'Coimbatore', 'Tamil Nadu'],
  ['savita', 'Savita Yadav', 'farmer', 'Agra', 'Uttar Pradesh'],
  ['joseph', 'Joseph Kurian', 'farmer', 'Idukki', 'Kerala'],
  ['karthik', 'Karthik Iyer', 'buyer', 'Bengaluru', 'Karnataka'],
  ['fatima', 'Fatima Sheikh', 'buyer', 'Pune', 'Maharashtra'],
];

const PRODUCTS = [
  // farmer, name, picture, category, price, unit, stock, minimum order, organic, description
  ['ramesh', 'Nashik red onion', 'onion', 'vegetables', 28, 'kg', 1800, 5, false, 'Firm, medium-sized bulbs, cured for two weeks so they store well.'],
  ['ramesh', 'Vine tomato', 'tomato', 'vegetables', 34, 'kg', 640, 2, true, 'Picked at first blush and ripens on the way. Grown with drip irrigation.'],
  ['ramesh', 'Thompson seedless grapes', 'grapes', 'fruits', 92, 'kg', 320, 2, false, 'Sweet, crisp bunches from a six-year-old vineyard.'],
  ['ramesh', 'Green capsicum', 'capsicum', 'vegetables', 58, 'kg', 210, 2, false, 'Thick-walled and grown under shade net.'],
  ['gurpreet', 'Basmati paddy, 1121', 'rice', 'grains', 64, 'kg', 5200, 25, false, 'Extra-long grain, sun-dried and cleaned.'],
  ['gurpreet', 'Sweet corn', 'corn', 'vegetables', 22, 'piece', 900, 10, false, 'Picked the same morning it ships, husk on.'],
  ['gurpreet', 'Winter peas', 'peas', 'vegetables', 48, 'kg', 380, 2, true, 'Tender, full pods from the first winter picking.'],
  ['gurpreet', 'Fresh buffalo milk', 'milk', 'dairy', 72, 'litre', 140, 2, false, 'Collected at dawn and chilled within the hour.'],
  ['lakshmi', 'Guntur red chilli', 'chilli', 'spices', 210, 'kg', 460, 1, false, 'Sun-dried and deep red, with strong heat.'],
  ['lakshmi', 'Groundnut in shell', 'groundnut', 'pulses', 84, 'kg', 1300, 5, false, 'Bold kernels from red soil, dried to low moisture.'],
  ['lakshmi', 'Banganapalle mango', 'mango', 'fruits', 118, 'kg', 260, 3, true, 'Ripened in straw, never with carbide.'],
  ['lakshmi', 'Purple brinjal', 'brinjal', 'vegetables', 32, 'kg', 300, 2, false, 'Glossy, with few seeds. Good for curries and roasting.'],
  ['murugan', 'Tender coconut', 'coconut', 'fruits', 38, 'piece', 740, 5, true, 'Cut to order from Pollachi palms.'],
  ['murugan', 'Nendran banana', 'banana', 'fruits', 66, 'dozen', 280, 1, false, 'Large cooking banana, right for chips.'],
  ['murugan', 'Country eggs', 'egg', 'dairy', 108, 'dozen', 120, 1, true, 'From free-roaming hens fed on millet.'],
  ['murugan', 'Bunched spinach', 'greens', 'vegetables', 26, 'kg', 95, 1, true, 'Washed in clean water and tied in small bunches.'],
  ['savita', 'Agra potato', 'potato', 'vegetables', 18, 'kg', 4200, 10, false, 'Clean-skinned table potato, graded by size.'],
  ['savita', 'Orange carrot', 'carrot', 'vegetables', 36, 'kg', 520, 2, false, 'Sweet winter carrots, topped and washed.'],
  ['savita', 'Kitchen garden cucumber', 'cucumber', 'vegetables', 24, 'kg', 330, 2, false, 'Crisp and thin-skinned.'],
  ['savita', 'Mandsaur garlic', 'garlic', 'spices', 136, 'kg', 240, 1, false, 'Tight white bulbs with large cloves.'],
  ['joseph', 'Idukki ginger', 'ginger', 'spices', 98, 'kg', 310, 1, true, 'Fibrous hill ginger with a sharp aroma.'],
  ['joseph', 'Wild forest honey', 'honey', 'dairy', 420, 'kg', 60, 1, true, 'Raw and unheated, only strained.'],
  ['joseph', 'Broad beans', 'beans', 'pulses', 74, 'kg', 190, 2, false, 'Shelled by hand and sold fresh.'],
  ['joseph', 'Hill tomato', 'tomato', 'vegetables', 42, 'kg', 180, 2, true, 'Slow-grown at 900 metres, with a fuller flavour.'],
  ['gurpreet', 'Storage potato', 'potato', 'vegetables', 16, 'kg', 6000, 25, false, 'Bulk grade for kitchens and chip makers.'],
  ['lakshmi', 'Bellary onion', 'onion', 'vegetables', 31, 'kg', 900, 5, false, 'Large, pink-skinned bulbs.'],
];

const MACHINES = [
  ['gurpreet', 'Mahindra 575 DI', 'tractor', '45 HP, 4 cylinder diesel', 1900, 'Well kept and serviced this season. Comes with a drawbar and hitch.'],
  ['ramesh', 'Swaraj 744 FE', 'tractor', '48 HP, power steering', 2100, 'Good for tillage and haulage. Fuel is not included.'],
  ['gurpreet', 'Self-propelled combine', 'harvester', '14 ft cutter bar', 9500, 'Harvests wheat and paddy. The price includes an operator.'],
  ['savita', 'Shaktiman rotavator', 'rotavator', '6 ft, 42 blades', 1100, 'Needs a tractor of 45 HP or more.'],
  ['ramesh', 'Spraying drone', 'drone', '10 litre tank, 6 rotors', 3200, 'Covers about an acre in ten minutes. Comes with a licensed pilot.'],
  ['murugan', 'Diesel water pump', 'pump', '5 HP, 3 inch outlet', 450, 'Portable, with 30 metres of hose.'],
  ['lakshmi', 'Tipping trolley', 'trolley', '5 tonne, two axle', 800, 'Hydraulic tipping, with new tyres.'],
  ['joseph', 'Hill power tiller', 'rotavator', '12 HP, narrow body', 950, 'Fits between plantation rows and on terraces.'],
];

const ADDRESS = '14 Sample Street, Demo Nagar, Chennai 600001';

async function seed() {
  // Sample accounts get a random password nobody knows. The demo buttons log in without one.
  const passwordHash = await bcrypt.hash(randomBytes(24).toString('hex'), 10);
  const users = await User.insertMany(
    PEOPLE.map(([key, name, role, district, state, isDemo = false], i) => ({
      name, role, district, state, isDemo, passwordHash,
      isSample: true,
      email: `${key}@krishikare.example`,
      createdAt: daysAgo(200 - i * 12),
    }))
  );
  const user = Object.fromEntries(PEOPLE.map(([key], i) => [key, users[i]]));

  const products = await Product.insertMany(
    PRODUCTS.map(([who, name, image, category, price, unit, stock, minOrder, organic, description], i) => ({
      name, image, category, price, unit, stock, minOrder, organic, description,
      farmer: copyOf(user[who]),
      createdAt: daysAgo(i * 3 + 1),
    }))
  );

  const buyers = [user.ananya, user.karthik, user.fatima];
  const orders = [];
  // 60 past orders over about six months, rising over time. Simple arithmetic
  // instead of random numbers, so the demo looks the same each time.
  for (let n = 0; n < 60; n++) {
    const product = products[(n * 7) % products.length];
    const buyer = buyers[n % buyers.length];
    const age = Math.round(165 * (1 - n / 60) ** 1.4);
    const quantity = product.minOrder * (3 + ((n * 5) % 9));
    const status = age > 6 ? (n % 17 === 5 ? 'cancelled' : 'delivered') : ['shipped', 'confirmed', 'placed'][n % 3];
    orders.push({
      buyer: buyer._id, buyerName: buyer.name,
      farmer: product.farmer._id, farmerName: product.farmer.name,
      items: [{ product: product._id, name: product.name, image: product.image, unit: product.unit, price: product.price, quantity }],
      total: product.price * quantity,
      address: ADDRESS, payment: n % 2 ? 'upi' : 'cod', status, createdAt: daysAgo(age),
    });
  }
  // Two new orders, so the demo farmer has something to confirm.
  for (const [index, quantity, buyer] of [[0, 40, user.ananya], [1, 12, user.karthik]]) {
    const p = products[index];
    orders.push({
      buyer: buyer._id, buyerName: buyer.name, farmer: p.farmer._id, farmerName: p.farmer.name,
      items: [{ product: p._id, name: p.name, image: p.image, unit: p.unit, price: p.price, quantity }],
      total: p.price * quantity, address: ADDRESS, payment: 'upi', status: 'placed',
    });
  }
  await Order.insertMany(orders);

  // Reviews only for delivered orders, and the averages are worked out from them.
  const comments = ['Fresh and well packed.', 'Good quality, arrived a day late.', 'Exactly as described. Will order again.', 'Better than my usual supplier.'];
  const reviews = new Map();
  orders.filter((o) => o.status === 'delivered').forEach((o, i) => {
    const product = o.items[0].product;
    reviews.set(`${product}-${o.buyer}`, {
      product, buyer: o.buyer, buyerName: o.buyerName,
      rating: [5, 4, 5, 5, 4, 3][i % 6], comment: comments[[2, 1, 0, 3, 0, 1][i % 6]], createdAt: o.createdAt,
    });
  });
  await Review.insertMany([...reviews.values()]);
  const averages = await Review.aggregate([{ $group: { _id: '$product', average: { $avg: '$rating' }, count: { $sum: 1 } } }]);
  await Promise.all(averages.map((a) => Product.updateOne({ _id: a._id }, { ratingAvg: Math.round(a.average * 10) / 10, ratingCount: a.count })));

  const machines = await Equipment.insertMany(
    MACHINES.map(([who, name, type, spec, pricePerDay, description]) => ({ name, type, spec, pricePerDay, description, owner: copyOf(user[who]) }))
  );
  const bookings = [
    // machine, renter, starts in, ends in, status
    [machines[1], user.savita, 2, 4, 'requested'],
    [machines[4], user.lakshmi, 5, 5, 'approved'],
    [machines[0], user.ramesh, 3, 6, 'approved'],
    [machines[3], user.ramesh, -20, -18, 'returned'],
  ];
  for (const [machine, renter, from, to, status] of bookings) {
    const [start, end] = [dayFromToday(from), dayFromToday(to)];
    const days = to - from + 1;
    const rental = await Rental.create({
      equipment: machine._id, equipmentName: machine.name, equipmentType: machine.type,
      owner: machine.owner._id, ownerName: machine.owner.name, renter: renter._id, renterName: renter.name,
      start, end, days, total: days * machine.pricePerDay, status,
    });
    if (status !== 'returned') await Equipment.updateOne({ _id: machine._id }, { $push: { bookings: { rental: rental._id, start, end } } });
  }

  const policy = (number, farmer, planId, crop, acres, status, claim) => {
    const plan = INSURANCE_PLANS.find((p) => p.id === planId);
    const sumInsured = plan.sumPerAcre * acres;
    return {
      number, farmer: farmer._id, farmerName: farmer.name, plan: plan.id, planName: plan.name, crop, acres, status,
      sumInsured, premium: Math.round(sumInsured * plan.rate),
      claim: claim && { ...claim, amount: Math.round((sumInsured * claim.lossPercent) / 100), submittedAt: daysAgo(2) },
    };
  };
  const year = new Date().getFullYear();
  await Policy.insertMany([
    policy(`KK-${year}-100421`, user.ramesh, 'horticulture', 'Onion', 4, 'active'),
    policy(`KK-${year}-100587`, user.ramesh, 'rabi', 'Wheat', 3, 'pending'),
    policy(`KK-${year}-100633`, user.savita, 'horticulture', 'Potato', 6, 'active', { reason: 'Hailstorm flattened the northern half of the field.', lossPercent: 35, status: 'submitted' }),
    policy(`KK-${year}-100702`, user.gurpreet, 'rabi', 'Wheat', 12, 'pending'),
    policy(`KK-${year}-100745`, user.lakshmi, 'horticulture', 'Chilli', 5, 'active', { reason: 'Thrips attack after late rain damaged the crop.', lossPercent: 20, status: 'approved' }),
  ]);
  console.log('Sample data added');
}

export async function seedIfEmpty() {
  if (!(await User.exists({}))) await seed();
}

export async function resetAndSeed() {
  await Promise.all([User, Product, Review, Order, Equipment, Rental, Policy].map((model) => model.deleteMany({})));
  await seed();
}
