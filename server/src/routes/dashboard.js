import { Router } from 'express';
import { salesByMonth, salesTotals, topProducts } from '../lib/reports.js';
import { allow } from '../middleware/auth.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Rental } from '../models/Rental.js';

export const dashboardRoutes = Router();

dashboardRoutes.get('/', allow('farmer'), async (req, res) => {
  const mine = { farmer: req.user._id };
  const [totals, months, top, newOrders, listings, rentalRequests] = await Promise.all([
    salesTotals(mine),
    salesByMonth(mine),
    topProducts(mine),
    Order.countDocuments({ ...mine, status: 'placed' }),
    Product.countDocuments({ 'farmer._id': req.user._id, active: true }),
    Rental.countDocuments({ owner: req.user._id, status: 'requested' }),
  ]);
  res.json({ ...totals, months, top, newOrders, listings, rentalRequests });
});
