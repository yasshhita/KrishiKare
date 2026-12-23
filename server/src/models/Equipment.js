import mongoose from 'mongoose';
import { EQUIPMENT_TYPES } from '../constants.js';

const ObjectId = mongoose.Schema.Types.ObjectId;

const equipmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: EQUIPMENT_TYPES, required: true },
    description: { type: String, default: '' },
    spec: { type: String, default: '' }, // short line such as "45 HP, diesel"
    pricePerDay: { type: Number, required: true, min: 1 },
    owner: {
      _id: { type: ObjectId, ref: 'User', required: true },
      name: String,
      state: String,
      district: String,
    },
    // Dates already taken. Kept here so a clash check and a booking
    // happen in one database step (see routes/rentals.js).
    bookings: [{ _id: false, rental: ObjectId, start: Date, end: Date }],
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);
equipmentSchema.index({ active: 1, type: 1, pricePerDay: 1 });
equipmentSchema.index({ 'owner._id': 1 });

export const Equipment = mongoose.model('Equipment', equipmentSchema);
