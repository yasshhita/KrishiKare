// Turns raw orders into the numbers and chart data on the dashboards.
import { Order } from '../models/Order.js';

const MONTHS = 6;

export async function salesByMonth(match = {}) {
  const now = new Date();
  const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (MONTHS - 1), 1));
  const rows = await Order.aggregate([
    { $match: { ...match, status: { $ne: 'cancelled' }, createdAt: { $gte: from } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, total: { $sum: '$total' } } },
  ]);
  const totals = new Map(rows.map((r) => [r._id, r.total]));

  // Fill in months with no sales so the chart has no gaps.
  return Array.from({ length: MONTHS }, (_, i) => {
    const month = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + i, 1));
    const label = month.toLocaleString('en-IN', { month: 'short', timeZone: 'UTC' });
    return { label, value: totals.get(month.toISOString().slice(0, 7)) ?? 0 };
  });
}

export async function topProducts(match = {}) {
  return Order.aggregate([
    { $match: { ...match, status: { $ne: 'cancelled' } } },
    { $unwind: '$items' },
    { $group: { _id: '$items.name', value: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
    { $sort: { value: -1, _id: 1 } },
    { $limit: 5 },
    { $project: { _id: 0, label: '$_id', value: 1 } },
  ]);
}

export async function salesTotals(match = {}) {
  const [row] = await Order.aggregate([
    { $match: { ...match, status: { $ne: 'cancelled' } } },
    { $group: { _id: null, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
  ]);
  return { revenue: row?.revenue ?? 0, orders: row?.orders ?? 0 };
}
