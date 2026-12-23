import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { RENTAL_FLOW } from '../constants.js';
import { HttpError } from '../lib/HttpError.js';
import { allow } from '../middleware/auth.js';
import { checkId, parse } from '../middleware/validate.js';
import { Equipment } from '../models/Equipment.js';
import { Rental } from '../models/Rental.js';

export const rentalRoutes = Router();
rentalRoutes.param('id', checkId);

const DAY_MS = 24 * 60 * 60 * 1000;
const INDIA_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const todayInIndia = () => new Date(Date.now() + INDIA_OFFSET_MS).toISOString().slice(0, 10);

const rentalSchema = z
  .object({
    equipment: z.string().regex(/^[0-9a-f]{24}$/i),
    start: z.iso.date('Choose a start date.'),
    end: z.iso.date('Choose an end date.'),
  })
  .refine((r) => r.start >= todayInIndia(), { path: ['start'], message: 'The start date has already passed.' })
  .refine((r) => r.end >= r.start, { path: ['end'], message: 'The end date must be on or after the start date.' });

rentalRoutes.post('/', allow('farmer'), async (req, res) => {
  const input = parse(rentalSchema, req.body);
  const start = new Date(input.start);
  const end = new Date(input.end);
  const days = (end - start) / DAY_MS + 1; // both the first and last day count
  if (days > 30) throw new HttpError(400, 'A machine can be rented for up to 30 days.');

  const rentalId = new mongoose.Types.ObjectId();
  // Two date ranges clash when each one starts before the other ends. The machine
  // is only updated if none of its bookings clash, so it can't be booked twice.
  const equipment = await Equipment.findOneAndUpdate(
    {
      _id: input.equipment,
      active: true,
      'owner._id': { $ne: req.user._id },
      bookings: { $not: { $elemMatch: { start: { $lte: end }, end: { $gte: start } } } },
    },
    { $push: { bookings: { rental: rentalId, start, end } } }
  ).lean();

  if (!equipment) {
    const current = await Equipment.findById(input.equipment).lean();
    if (!current?.active) throw new HttpError(404, 'This machine is no longer listed.');
    if (current.owner._id.equals(req.user._id)) throw new HttpError(400, 'This is your own machine.');
    throw new HttpError(409, 'The machine is already booked on some of those days.');
  }

  try {
    const rental = await Rental.create({
      _id: rentalId,
      equipment: equipment._id,
      equipmentName: equipment.name,
      equipmentType: equipment.type,
      owner: equipment.owner._id,
      ownerName: equipment.owner.name,
      renter: req.user._id,
      renterName: req.user.name,
      start,
      end,
      days,
      total: days * equipment.pricePerDay,
    });
    res.status(201).json({ rental });
  } catch (error) {
    await freeDates(equipment._id, rentalId);
    throw error;
  }
});

const freeDates = (equipmentId, rentalId) =>
  Equipment.updateOne({ _id: equipmentId }, { $pull: { bookings: { rental: rentalId } } });

rentalRoutes.get('/', allow('farmer'), async (req, res) => {
  const [renting, lending] = await Promise.all([
    Rental.find({ renter: req.user._id }).sort({ createdAt: -1 }).limit(100).lean(),
    Rental.find({ owner: req.user._id }).sort({ createdAt: -1 }).limit(100).lean(),
  ]);
  res.json({ renting, lending });
});

rentalRoutes.patch('/:id/status', allow('farmer'), async (req, res) => {
  const { status } = parse(z.object({ status: z.enum(Object.keys(RENTAL_FLOW)) }), req.body);
  const rental = await Rental.findById(req.params.id);
  const isOwner = rental?.owner.equals(req.user._id);
  const isRenter = rental?.renter.equals(req.user._id);
  if (!isOwner && !isRenter) throw new HttpError(404, 'Rental not found.');

  // The renter may cancel; approving, declining and returning are the owner's call.
  if ((status === 'cancelled') !== isRenter) throw new HttpError(403, 'You cannot make that change.');
  if (!RENTAL_FLOW[rental.status].includes(status)) {
    throw new HttpError(409, `A rental that is ${rental.status} cannot become ${status}.`);
  }
  const updated = await Rental.findOneAndUpdate({ _id: rental._id, status: rental.status }, { status }, { returnDocument: 'after' });
  if (!updated) throw new HttpError(409, 'This rental was just changed. Refresh and try again.');
  if (status !== 'approved') await freeDates(rental.equipment, rental._id);
  res.json({ rental: updated });
});
