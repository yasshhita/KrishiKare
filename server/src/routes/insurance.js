import { randomInt } from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { INSURANCE_PLANS } from '../constants.js';
import { HttpError } from '../lib/HttpError.js';
import { allow } from '../middleware/auth.js';
import { checkId, parse } from '../middleware/validate.js';
import { Policy } from '../models/Policy.js';

export const insuranceRoutes = Router();
insuranceRoutes.param('id', checkId);

const quoteSchema = z.object({
  plan: z.enum(INSURANCE_PLANS.map((p) => p.id), 'Choose a plan.'),
  crop: z.string(),
  acres: z.coerce.number('Enter your land area.').min(0.5, 'The smallest area is half an acre.').max(100, 'The largest area is 100 acres.'),
});

export function calculateQuote({ plan: planId, crop, acres }) {
  const plan = INSURANCE_PLANS.find((p) => p.id === planId);
  if (!plan.crops.includes(crop)) throw new HttpError(400, `${plan.name} does not include that crop.`);
  const sumInsured = Math.round(plan.sumPerAcre * acres);
  return { plan: plan.id, planName: plan.name, crop, acres, sumInsured, premium: Math.round(sumInsured * plan.rate) };
}

insuranceRoutes.get('/plans', (req, res) => {
  res.json({ plans: INSURANCE_PLANS });
});

insuranceRoutes.post('/quote', (req, res) => {
  res.json({ quote: calculateQuote(parse(quoteSchema, req.body)) });
});

insuranceRoutes.post('/policies', allow('farmer'), async (req, res) => {
  const quote = calculateQuote(parse(quoteSchema, req.body)); // recalculated here, never trusted from the browser
  const policy = await Policy.create({
    ...quote,
    number: `KK-${new Date().getFullYear()}-${randomInt(100000, 1000000)}`,
    farmer: req.user._id,
    farmerName: req.user.name,
  });
  res.status(201).json({ policy });
});

insuranceRoutes.get('/policies', allow('farmer'), async (req, res) => {
  const policies = await Policy.find({ farmer: req.user._id }).sort({ createdAt: -1 }).lean();
  res.json({ policies });
});

const claimSchema = z.object({
  reason: z.string().trim().min(10, 'Describe what happened in a sentence.').max(400),
  lossPercent: z.coerce.number().int().min(1, 'Enter the share of crop lost.').max(100),
});

insuranceRoutes.post('/policies/:id/claim', allow('farmer'), async (req, res) => {
  const { reason, lossPercent } = parse(claimSchema, req.body);
  const policy = await Policy.findOne({ _id: req.params.id, farmer: req.user._id });
  if (!policy) throw new HttpError(404, 'Policy not found.');
  if (policy.status !== 'active') throw new HttpError(409, 'You can only claim on an active policy.');

  const claim = { reason, lossPercent, amount: Math.round((policy.sumInsured * lossPercent) / 100), status: 'submitted', submittedAt: new Date() };
  const updated = await Policy.findOneAndUpdate({ _id: policy._id, 'claim.status': 'none' }, { claim }, { returnDocument: 'after' });
  if (!updated) throw new HttpError(409, 'A claim was already made on this policy.');
  res.status(201).json({ policy: updated });
});
