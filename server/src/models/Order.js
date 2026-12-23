import mongoose from 'mongoose';
import { ORDER_FLOW } from '../constants.js';

const ObjectId = mongoose.Schema.Types.ObjectId;

const orderSchema = new mongoose.Schema(
  {
    buyer: { type: ObjectId, ref: 'User', required: true },
    buyerName: String,
    farmer: { type: ObjectId, ref: 'User', required: true },
    farmerName: String,
    // Name and price are copied at purchase time, so later price changes
    // never rewrite the history of an old order.
    items: [
      {
        _id: false,
        product: { type: ObjectId, ref: 'Product' },
        name: String,
        image: String,
        unit: String,
        price: Number,
        quantity: Number,
      },
    ],
    total: { type: Number, required: true },
    address: { type: String, required: true },
    payment: { type: String, enum: ['cod', 'upi'], default: 'cod' },
    status: { type: String, enum: Object.keys(ORDER_FLOW), default: 'placed' },
  },
  { timestamps: true }
);
orderSchema.index({ buyer: 1, createdAt: -1 });
orderSchema.index({ farmer: 1, createdAt: -1 });

export const Order = mongoose.model('Order', orderSchema);
