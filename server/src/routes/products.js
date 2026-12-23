import { Router } from 'express';
import { z } from 'zod';
import { PRODUCT_CATEGORIES, PRODUCT_IMAGES } from '../constants.js';
import { HttpError } from '../lib/HttpError.js';
import { allow } from '../middleware/auth.js';
import { checkId, parse } from '../middleware/validate.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Review } from '../models/Review.js';

export const productRoutes = Router();
productRoutes.param('id', checkId);

const PAGE_SIZE = 12;
const SORTS = {
  newest: { createdAt: -1 },
  cheapest: { price: 1 },
  priciest: { price: -1 },
  rating: { ratingAvg: -1, ratingCount: -1 },
};

const listSchema = z.object({
  q: z.string().trim().max(60).optional(),
  category: z.enum(PRODUCT_CATEGORIES).optional(),
  organic: z.literal('true').optional(),
  sort: z.enum(Object.keys(SORTS)).default('newest'),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

productRoutes.get('/', async (req, res) => {
  const { q, category, organic, sort, page } = parse(listSchema, req.query);
  const filter = { active: true };
  if (category) filter.category = category;
  if (organic) filter.organic = true;
  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: pattern }, { 'farmer.state': pattern }, { 'farmer.district': pattern }];
  }
  const [items, total] = await Promise.all([
    // _id breaks ties so an item never appears on two pages
    Product.find(filter).sort({ ...SORTS[sort], _id: 1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(),
    Product.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) });
});

// Average, lowest and highest price per crop, for the rate board on the home page.
productRoutes.get('/rates', async (req, res) => {
  const rates = await Product.aggregate([
    { $match: { active: true, stock: { $gt: 0 } } },
    {
      $group: {
        _id: { image: '$image', unit: '$unit' },
        low: { $min: '$price' },
        high: { $max: '$price' },
        average: { $avg: '$price' },
        sellers: { $addToSet: '$farmer._id' },
      },
    },
    { $project: { _id: 0, crop: '$_id.image', unit: '$_id.unit', low: 1, high: 1, average: { $round: '$average' }, sellers: { $size: '$sellers' } } },
    { $sort: { sellers: -1, crop: 1 } },
    { $limit: 8 },
  ]);
  res.json({ rates });
});

productRoutes.get('/mine', allow('farmer'), async (req, res) => {
  const items = await Product.find({ 'farmer._id': req.user._id }).sort({ createdAt: -1 }).lean();
  res.json({ items });
});

productRoutes.get('/:id', async (req, res) => {
  const product = await Product.findById(req.params.id).lean();
  if (!product?.active) throw new HttpError(404, 'This product is no longer listed.');
  const reviews = await Review.find({ product: product._id }).select('-buyer').sort({ createdAt: -1 }).limit(20).lean();
  res.json({ product, reviews });
});

const productSchema = z.object({
  name: z.string().trim().min(2, 'Give the product a name.').max(60),
  description: z.string().trim().max(600).default(''),
  category: z.enum(PRODUCT_CATEGORIES, 'Choose a category.'),
  image: z.enum(PRODUCT_IMAGES, 'Choose a picture.'),
  price: z.coerce.number().int('Use whole rupees.').min(1, 'Enter a price.').max(100000),
  unit: z.enum(['kg', 'dozen', 'litre', 'piece']),
  stock: z.coerce.number().int().min(0).max(100000),
  minOrder: z.coerce.number().int().min(1).max(1000),
  organic: z.boolean().default(false),
});

productRoutes.post('/', allow('farmer'), async (req, res) => {
  const { _id, name, state, district } = req.user;
  const product = await Product.create({
    ...parse(productSchema, req.body),
    farmer: { _id, name, state, district },
  });
  res.status(201).json({ product });
});

// Matching on the farmer's id means nobody can edit someone else's product.
productRoutes.put('/:id', allow('farmer'), async (req, res) => {
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, 'farmer._id': req.user._id },
    parse(productSchema, req.body),
    { returnDocument: 'after' }
  );
  if (!product) throw new HttpError(404, 'You have no such product.');
  res.json({ product });
});

productRoutes.delete('/:id', allow('farmer'), async (req, res) => {
  const product = await Product.findOneAndDelete({ _id: req.params.id, 'farmer._id': req.user._id });
  if (!product) throw new HttpError(404, 'You have no such product.');
  await Review.deleteMany({ product: product._id });
  res.status(204).end();
});

const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Choose 1 to 5 stars.').max(5),
  comment: z.string().trim().max(400).default(''),
});

productRoutes.post('/:id/reviews', allow('buyer'), async (req, res) => {
  const details = parse(reviewSchema, req.body);
  const product = await Product.findById(req.params.id);
  if (!product) throw new HttpError(404, 'This product is no longer listed.');

  const received = await Order.exists({ buyer: req.user._id, status: 'delivered', 'items.product': product._id });
  if (!received) throw new HttpError(403, 'You can review a product once it has been delivered to you.');

  await Review.findOneAndUpdate(
    { product: product._id, buyer: req.user._id },
    { ...details, buyerName: req.user.name },
    { upsert: true }
  );
  const [stats] = await Review.aggregate([
    { $match: { product: product._id } },
    { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await Product.updateOne({ _id: product._id }, { ratingAvg: Math.round(stats.average * 10) / 10, ratingCount: stats.count });
  res.status(201).json({ message: 'Review saved.' });
});
