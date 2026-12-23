import mongoose from 'mongoose';
import { PRODUCT_CATEGORIES, PRODUCT_IMAGES } from '../constants.js';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: { type: String, enum: PRODUCT_CATEGORIES, required: true },
    image: { type: String, enum: PRODUCT_IMAGES, required: true },
    price: { type: Number, required: true, min: 1 }, // whole rupees per unit
    unit: { type: String, enum: ['kg', 'dozen', 'litre', 'piece'], default: 'kg' },
    stock: { type: Number, required: true, min: 0 },
    minOrder: { type: Number, default: 1, min: 1 },
    organic: { type: Boolean, default: false },
    // A small copy of the farmer's details lives on each product, so the
    // market page needs one query instead of a second lookup per product.
    farmer: {
      _id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      name: String,
      state: String,
      district: String,
    },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Indexes work like the index of a book: MongoDB jumps to matching products
// instead of reading every one. `npm run bench` measures the difference.
productSchema.index({ active: 1, createdAt: -1 });
productSchema.index({ active: 1, price: 1 });
productSchema.index({ active: 1, category: 1, createdAt: -1 });
productSchema.index({ active: 1, category: 1, price: 1 });
productSchema.index({ 'farmer._id': 1, createdAt: -1 });

export const Product = mongoose.model('Product', productSchema);
