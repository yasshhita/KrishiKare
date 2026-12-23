import mongoose from 'mongoose';
import { RENTAL_FLOW } from '../constants.js';

const ObjectId = mongoose.Schema.Types.ObjectId;

const rentalSchema = new mongoose.Schema(
  {
    equipment: { type: ObjectId, ref: 'Equipment', required: true },
    equipmentName: String,
    equipmentType: String,
    owner: { type: ObjectId, ref: 'User', required: true },
    ownerName: String,
    renter: { type: ObjectId, ref: 'User', required: true },
    renterName: String,
    start: { type: Date, required: true },
    end: { type: Date, required: true },
    days: { type: Number, required: true },
    total: { type: Number, required: true },
    status: { type: String, enum: Object.keys(RENTAL_FLOW), default: 'requested' },
  },
  { timestamps: true }
);
rentalSchema.index({ renter: 1, createdAt: -1 });
rentalSchema.index({ owner: 1, createdAt: -1 });

export const Rental = mongoose.model('Rental', rentalSchema);
