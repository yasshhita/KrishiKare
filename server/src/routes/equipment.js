import { Router } from 'express';
import { z } from 'zod';
import { EQUIPMENT_TYPES } from '../constants.js';
import { HttpError } from '../lib/HttpError.js';
import { allow } from '../middleware/auth.js';
import { checkId, parse } from '../middleware/validate.js';
import { Equipment } from '../models/Equipment.js';
import { Rental } from '../models/Rental.js';

export const equipmentRoutes = Router();
equipmentRoutes.param('id', checkId);

equipmentRoutes.get('/', async (req, res) => {
  const { type } = parse(z.object({ type: z.enum(EQUIPMENT_TYPES).optional() }), req.query);
  const items = await Equipment.find({ active: true, ...(type && { type }) }).select('-bookings').sort({ pricePerDay: 1 }).limit(60).lean();
  res.json({ items });
});

equipmentRoutes.get('/mine', allow('farmer'), async (req, res) => {
  const items = await Equipment.find({ 'owner._id': req.user._id }).select('-bookings').sort({ createdAt: -1 }).lean();
  res.json({ items });
});

equipmentRoutes.get('/:id', async (req, res) => {
  const equipment = await Equipment.findById(req.params.id).lean();
  if (!equipment?.active) throw new HttpError(404, 'This machine is no longer listed.');
  const now = new Date();
  equipment.bookings = equipment.bookings
    .filter((b) => b.end >= now)
    .sort((a, b) => a.start - b.start)
    .map(({ start, end }) => ({ start, end }));
  res.json({ equipment });
});

const equipmentSchema = z.object({
  name: z.string().trim().min(2, 'Give the machine a name.').max(60),
  type: z.enum(EQUIPMENT_TYPES, 'Choose a type.'),
  spec: z.string().trim().max(80).default(''),
  description: z.string().trim().max(600).default(''),
  pricePerDay: z.coerce.number().int('Use whole rupees.').min(1, 'Enter a daily price.').max(100000),
});

equipmentRoutes.post('/', allow('farmer'), async (req, res) => {
  const { _id, name, state, district } = req.user;
  const equipment = await Equipment.create({ ...parse(equipmentSchema, req.body), owner: { _id, name, state, district } });
  res.status(201).json({ equipment });
});

equipmentRoutes.put('/:id', allow('farmer'), async (req, res) => {
  const equipment = await Equipment.findOneAndUpdate(
    { _id: req.params.id, 'owner._id': req.user._id },
    parse(equipmentSchema, req.body),
    { returnDocument: 'after' }
  );
  if (!equipment) throw new HttpError(404, 'You have no such machine.');
  res.json({ equipment });
});

equipmentRoutes.delete('/:id', allow('farmer'), async (req, res) => {
  const open = await Rental.exists({ equipment: req.params.id, owner: req.user._id, status: { $in: ['requested', 'approved'] } });
  if (open) throw new HttpError(409, 'Finish or decline its open rentals first.');
  const equipment = await Equipment.findOneAndDelete({ _id: req.params.id, 'owner._id': req.user._id });
  if (!equipment) throw new HttpError(404, 'You have no such machine.');
  res.status(204).end();
});
