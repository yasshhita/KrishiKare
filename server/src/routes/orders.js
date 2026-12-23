import { Router } from 'express';
import { z } from 'zod';
import { ORDER_FLOW } from '../constants.js';
import { HttpError } from '../lib/HttpError.js';
import { allow } from '../middleware/auth.js';
import { checkId, parse } from '../middleware/validate.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';

export const orderRoutes = Router();
orderRoutes.param('id', checkId);

const checkoutSchema = z.object({
  items: z
    .array(z.object({ product: z.string().regex(/^[0-9a-f]{24}$/i), quantity: z.number().int().min(1).max(100000) }))
    .min(1, 'Your cart is empty.')
    .max(50),
  address: z.string().trim().min(10, 'Enter a full delivery address.').max(300),
  payment: z.enum(['cod', 'upi']),
});

const putBack = (items) =>
  Promise.all(items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } })));

orderRoutes.post('/', allow('buyer'), async (req, res) => {
  const { items, address, payment } = parse(checkoutSchema, req.body);
  if (new Set(items.map((i) => i.product)).size !== items.length) {
    throw new HttpError(400, 'Each product can appear only once in an order.');
  }

  const reserved = [];
  const byFarmer = new Map();
  try {
    for (const { product: id, quantity } of items) {
      // "Is there enough stock?" and "take it" happen in one step, so two
      // buyers can never both get the last sack.
      const product = await Product.findOneAndUpdate(
        { _id: id, active: true, stock: { $gte: quantity }, minOrder: { $lte: quantity } },
        { $inc: { stock: -quantity } },
        { returnDocument: 'after' }
      ).lean();
      if (!product) {
        const current = await Product.findById(id).lean();
        if (!current?.active) throw new HttpError(409, 'A product in your cart is no longer listed.');
        if (quantity < current.minOrder) {
          throw new HttpError(409, `The smallest order for ${current.name} is ${current.minOrder} ${current.unit}.`);
        }
        throw new HttpError(409, `Only ${current.stock} ${current.unit} of ${current.name} left.`);
      }
      const line = { product: product._id, name: product.name, image: product.image, unit: product.unit, price: product.price, quantity };
      reserved.push(line);

      const key = String(product.farmer._id);
      if (!byFarmer.has(key)) byFarmer.set(key, { farmer: product.farmer, items: [] });
      byFarmer.get(key).items.push(line);
    }

    // One order per farmer, because each farmer ships their own produce.
    // Prices come from the database, never from the browser.
    const orders = await Order.insertMany(
      [...byFarmer.values()].map((group) => ({
        buyer: req.user._id,
        buyerName: req.user.name,
        farmer: group.farmer._id,
        farmerName: group.farmer.name,
        items: group.items,
        total: group.items.reduce((sum, i) => sum + i.price * i.quantity, 0),
        address,
        payment,
      }))
    );
    res.status(201).json({ orders });
  } catch (error) {
    await putBack(reserved);
    throw error;
  }
});

// Buyers see what they bought, farmers see what they sold.
orderRoutes.get('/', allow('buyer', 'farmer'), async (req, res) => {
  const orders = await Order.find({ [req.user.role]: req.user._id }).sort({ createdAt: -1 }).limit(100).lean();
  res.json({ orders });
});

orderRoutes.patch('/:id/status', allow('buyer', 'farmer'), async (req, res) => {
  const { status } = parse(z.object({ status: z.enum(Object.keys(ORDER_FLOW)) }), req.body);
  const order = await Order.findOne({ _id: req.params.id, [req.user.role]: req.user._id });
  if (!order) throw new HttpError(404, 'Order not found.');

  if (req.user.role === 'buyer' && !(status === 'cancelled' && order.status === 'placed')) {
    throw new HttpError(403, 'You can only cancel an order before the farmer confirms it.');
  }
  if (!ORDER_FLOW[order.status].includes(status)) {
    throw new HttpError(409, `An order that is ${order.status} cannot become ${status}.`);
  }
  // Matching the old status stops two clicks from cancelling (and restocking) twice.
  const updated = await Order.findOneAndUpdate({ _id: order._id, status: order.status }, { status }, { returnDocument: 'after' });
  if (!updated) throw new HttpError(409, 'This order was just changed. Refresh and try again.');
  if (status === 'cancelled') await putBack(order.items);
  res.json({ order: updated });
});
