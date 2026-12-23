import { Router } from 'express';
import { z } from 'zod';
import { HttpError } from '../lib/HttpError.js';
import { salesByMonth, salesTotals, topProducts } from '../lib/reports.js';
import { allow } from '../middleware/auth.js';
import { checkId, parse } from '../middleware/validate.js';
import { Policy } from '../models/Policy.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';

export const adminRoutes = Router();
adminRoutes.use(allow('admin')); // protects every route below
adminRoutes.param('id', checkId);

// Anyone can open the demo admin, so it must not reveal real visitors' emails.
const maskEmail = (email) => email.replace(/^(.).*(@.*)$/, '$1•••$2');

adminRoutes.get('/stats', async (req, res) => {
  const [totals, months, top, farmers, buyers, listings, pendingPolicies, openClaims] = await Promise.all([
    salesTotals(),
    salesByMonth(),
    topProducts(),
    User.countDocuments({ role: 'farmer' }),
    User.countDocuments({ role: 'buyer' }),
    Product.countDocuments({ active: true }),
    Policy.countDocuments({ status: 'pending' }),
    Policy.countDocuments({ 'claim.status': 'submitted' }),
  ]);
  res.json({ ...totals, months, top, farmers, buyers, listings, pendingPolicies, openClaims });
});

adminRoutes.get('/users', async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).limit(200).lean();
  res.json({ users: users.map((u) => ({ ...u, email: req.user.isDemo ? maskEmail(u.email) : u.email })) });
});

adminRoutes.patch('/users/:id', async (req, res) => {
  const { suspended } = parse(z.object({ suspended: z.boolean() }), req.body);
  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, 'User not found.');
  if (user.role === 'admin' || user.isDemo) throw new HttpError(403, 'This account cannot be suspended.');
  if (req.user.isDemo && !user.isSample) throw new HttpError(403, 'The demo admin can only suspend sample accounts.');
  user.suspended = suspended;
  await user.save();
  res.json({ message: suspended ? 'Account suspended.' : 'Account restored.' });
});

adminRoutes.get('/products', async (req, res) => {
  const items = await Product.find().sort({ createdAt: -1 }).limit(200).lean();
  res.json({ items });
});

adminRoutes.patch('/products/:id', async (req, res) => {
  const { active } = parse(z.object({ active: z.boolean() }), req.body);
  const product = await Product.findByIdAndUpdate(req.params.id, { active }, { returnDocument: 'after' });
  if (!product) throw new HttpError(404, 'Product not found.');
  res.json({ product });
});

adminRoutes.get('/policies', async (req, res) => {
  const policies = await Policy.find().sort({ createdAt: -1 }).limit(200).lean();
  res.json({ policies });
});

adminRoutes.patch('/policies/:id', async (req, res) => {
  const { status } = parse(z.object({ status: z.enum(['active', 'rejected']) }), req.body);
  const policy = await Policy.findOneAndUpdate({ _id: req.params.id, status: 'pending' }, { status }, { returnDocument: 'after' });
  if (!policy) throw new HttpError(409, 'This application was already decided.');
  res.json({ policy });
});

adminRoutes.patch('/policies/:id/claim', async (req, res) => {
  const { status } = parse(z.object({ status: z.enum(['approved', 'rejected']) }), req.body);
  const policy = await Policy.findOneAndUpdate(
    { _id: req.params.id, 'claim.status': 'submitted' },
    { 'claim.status': status },
    { returnDocument: 'after' }
  );
  if (!policy) throw new HttpError(409, 'There is no open claim on this policy.');
  res.json({ policy });
});
