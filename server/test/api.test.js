import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/db.js';
import { resetAndSeed } from '../src/lib/seed.js';
import { Equipment } from '../src/models/Equipment.js';
import { Product } from '../src/models/Product.js';

const app = createApp({ limitRequests: false });
const date = (days) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

async function loginAs(role) {
  const agent = request.agent(app); // an agent keeps cookies, like a browser
  await agent.post('/api/auth/demo').send({ role }).expect(200);
  return agent;
}

const newFarmer = { name: 'Test Farmer', email: 'test@example.com', password: 'long-enough', role: 'farmer', state: 'Goa', district: 'Panaji' };

beforeAll(connectDatabase);
beforeEach(resetAndSeed);
afterAll(disconnectDatabase);

describe('accounts and roles', () => {
  it('registers, logs out and logs back in', async () => {
    const agent = request.agent(app);
    const res = await agent.post('/api/auth/register').send(newFarmer).expect(201);
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.headers['set-cookie'][0]).toMatch(/HttpOnly/);
    await agent.post('/api/auth/logout').expect(204);
    expect((await agent.get('/api/auth/me')).body.user).toBeNull();
    await agent.post('/api/auth/login').send({ email: 'TEST@example.com', password: 'long-enough' }).expect(200);
    expect((await agent.get('/api/auth/me')).body.user.name).toBe('Test Farmer');
  });

  it('refuses a wrong password, a duplicate email and signing up as admin', async () => {
    await request(app).post('/api/auth/register').send(newFarmer).expect(201);
    await request(app).post('/api/auth/register').send(newFarmer).expect(409);
    await request(app).post('/api/auth/login').send({ email: newFarmer.email, password: 'wrong' }).expect(401);
    await request(app).post('/api/auth/register').send({ ...newFarmer, email: 'a@b.com', role: 'admin' }).expect(400);
  });

  it('refuses database operators in place of text', async () => {
    await request(app).post('/api/auth/login').send({ email: { $ne: null }, password: { $ne: null } }).expect(400);
  });

  it('keeps each role inside its own area', async () => {
    await request(app).get('/api/dashboard').expect(401);
    const [buyer, farmer, admin] = await Promise.all(['buyer', 'farmer', 'admin'].map(loginAs));
    await buyer.get('/api/admin/stats').expect(403);
    await farmer.get('/api/admin/users').expect(403);
    await buyer.post('/api/products').send({}).expect(403);
    await farmer.post('/api/orders').send({}).expect(403);
    await admin.get('/api/admin/stats').expect(200);
  });

  it('locks out a suspended user at once', async () => {
    const admin = await loginAs('admin');
    const { users } = (await admin.get('/api/admin/users')).body;
    expect(users[0].email).toContain('•••');
    const demo = users.find((u) => u.isDemo && u.role === 'buyer');
    await admin.patch(`/api/admin/users/${demo._id}`).send({ suspended: true }).expect(403);
    const sample = users.find((u) => !u.isDemo);
    await admin.patch(`/api/admin/users/${sample._id}`).send({ suspended: true }).expect(200);
  });

  it('stops the demo admin from suspending a real visitor', async () => {
    const id = (await request(app).post('/api/auth/register').send(newFarmer)).body.user.id;
    const admin = await loginAs('admin');
    await admin.patch(`/api/admin/users/${id}`).send({ suspended: true }).expect(403);
  });
});

describe('market', () => {
  it('filters, searches and sorts', async () => {
    const res = await request(app).get('/api/products?category=fruits&sort=cheapest').expect(200);
    const prices = res.body.items.map((p) => p.price);
    expect(res.body.items.every((p) => p.category === 'fruits')).toBe(true);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    expect((await request(app).get('/api/products?q=nashik')).body.total).toBeGreaterThan(0);
    expect((await request(app).get('/api/products?q=.*')).body.total).toBe(0);
  });

  it('lets a farmer manage only their own products', async () => {
    const farmer = await loginAs('farmer');
    const body = { name: 'Okra', category: 'vegetables', image: 'greens', price: 40, unit: 'kg', stock: 10, minOrder: 1 };
    const { product } = (await farmer.post('/api/products').send(body).expect(201)).body;
    await farmer.put(`/api/products/${product._id}`).send({ ...body, price: 45 }).expect(200);
    const other = await Product.findOne({ 'farmer.name': 'Gurpreet Singh' });
    await farmer.put(`/api/products/${other._id}`).send(body).expect(404);
    await farmer.delete(`/api/products/${other._id}`).expect(404);
    await farmer.delete(`/api/products/${product._id}`).expect(204);
  });
});

describe('orders', () => {
  const address = '1 Test Road, Chennai 600001';

  it('splits a cart by farmer, takes stock and ignores prices from the browser', async () => {
    const buyer = await loginAs('buyer');
    const a = await Product.findOne({ name: 'Vine tomato' });
    const b = await Product.findOne({ name: 'Sweet corn' });
    const res = await buyer.post('/api/orders').send({
      address, payment: 'cod',
      items: [{ product: a.id, quantity: 4, price: 1 }, { product: b.id, quantity: 10 }],
    }).expect(201);
    expect(res.body.orders.map((o) => o.total).sort((x, y) => x - y)).toEqual([4 * a.price, 10 * b.price]);
    expect((await Product.findById(a.id)).stock).toBe(a.stock - 4);
  });

  it('puts stock back when one item in the cart is unavailable', async () => {
    const buyer = await loginAs('buyer');
    const a = await Product.findOne({ name: 'Vine tomato' });
    const b = await Product.findOne({ name: 'Wild forest honey' });
    await buyer.post('/api/orders').send({ address, payment: 'cod', items: [{ product: a.id, quantity: 4 }, { product: b.id, quantity: 61 }] }).expect(409);
    expect((await Product.findById(a.id)).stock).toBe(a.stock);
  });

  it('never oversells when many buyers order at once', async () => {
    const buyer = await loginAs('buyer');
    const { id } = await Product.findOneAndUpdate({ name: 'Wild forest honey' }, { stock: 3 });
    const results = await Promise.all(
      Array.from({ length: 10 }, () => buyer.post('/api/orders').send({ address, payment: 'cod', items: [{ product: id, quantity: 1 }] }))
    );
    expect(results.filter((r) => r.status === 201)).toHaveLength(3);
    expect((await Product.findById(id)).stock).toBe(0);
  });

  it('moves through its steps in order and restocks when cancelled', async () => {
    const [buyer, farmer] = await Promise.all(['buyer', 'farmer'].map(loginAs));
    const p = await Product.findOne({ name: 'Vine tomato' });
    const place = async () => (await buyer.post('/api/orders').send({ address, payment: 'upi', items: [{ product: p.id, quantity: 5 }] })).body.orders[0]._id;
    const move = (agent, id, status) => agent.patch(`/api/orders/${id}/status`).send({ status });

    const first = await place();
    await move(buyer, first, 'delivered').expect(403);
    await move(farmer, first, 'delivered').expect(409);
    for (const status of ['confirmed', 'shipped', 'delivered']) await move(farmer, first, status).expect(200);
    await buyer.post(`/api/products/${p.id}/reviews`).send({ rating: 4 }).expect(201);

    const second = await place();
    await move(buyer, second, 'cancelled').expect(200);
    await move(buyer, second, 'cancelled').expect(403);
    expect((await Product.findById(p.id)).stock).toBe(p.stock - 5);
  });

  it('only accepts reviews from buyers who received the product', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({ ...newFarmer, role: 'buyer' });
    const p = await Product.findOne();
    await agent.post(`/api/products/${p.id}/reviews`).send({ rating: 1 }).expect(403);
  });
});

describe('rentals', () => {
  it('refuses clashing dates, even when requested at the same moment', async () => {
    const farmer = await loginAs('farmer');
    const { id, pricePerDay } = await Equipment.findOne({ name: 'Diesel water pump' });
    const book = (start, end) => farmer.post('/api/rentals').send({ equipment: id, start: date(start), end: date(end) });

    const results = await Promise.all([book(10, 12), book(11, 14), book(12, 12)]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409, 409]);
    const rental = results.find((r) => r.status === 201).body.rental;
    expect(rental.total).toBe(rental.days * pricePerDay);

    await farmer.patch(`/api/rentals/${rental._id}/status`).send({ status: 'approved' }).expect(403);
    await farmer.patch(`/api/rentals/${rental._id}/status`).send({ status: 'cancelled' }).expect(200);
    await book(10, 14).expect(201);
  });

  it('refuses past dates and renting your own machine', async () => {
    const farmer = await loginAs('farmer');
    const mine = await Equipment.findOne({ 'owner.name': 'Ramesh Patil' });
    await farmer.post('/api/rentals').send({ equipment: mine.id, start: date(20), end: date(21) }).expect(400);
    const other = await Equipment.findOne({ name: 'Diesel water pump' });
    await farmer.post('/api/rentals').send({ equipment: other.id, start: date(-3), end: date(1) }).expect(400);
  });
});

describe('insurance', () => {
  it('goes from quote to policy to approved claim', async () => {
    const [farmer, admin] = await Promise.all(['farmer', 'admin'].map(loginAs));
    const input = { plan: 'rabi', crop: 'Wheat', acres: 2 };
    const { quote } = (await request(app).post('/api/insurance/quote').send(input).expect(200)).body;
    expect(quote).toMatchObject({ sumInsured: 72000, premium: 1080 });
    await request(app).post('/api/insurance/quote').send({ ...input, crop: 'Mango' }).expect(400);

    const { policy } = (await farmer.post('/api/insurance/policies').send({ ...input, premium: 1 }).expect(201)).body;
    expect(policy.premium).toBe(1080);
    const claim = { reason: 'Hail damaged half of the field.', lossPercent: 50 };
    await farmer.post(`/api/insurance/policies/${policy._id}/claim`).send(claim).expect(409);
    await admin.patch(`/api/admin/policies/${policy._id}`).send({ status: 'active' }).expect(200);
    const claimed = await farmer.post(`/api/insurance/policies/${policy._id}/claim`).send(claim).expect(201);
    expect(claimed.body.policy.claim.amount).toBe(36000);
    await farmer.post(`/api/insurance/policies/${policy._id}/claim`).send(claim).expect(409);
    await admin.patch(`/api/admin/policies/${policy._id}/claim`).send({ status: 'approved' }).expect(200);
  });
});

it('gives every role its pages without errors', async () => {
  const pages = { buyer: ['orders'], farmer: ['orders', 'dashboard', 'rentals', 'products/mine', 'equipment/mine', 'insurance/policies'], admin: ['admin/stats', 'admin/products', 'admin/policies'] };
  for (const [role, paths] of Object.entries(pages)) {
    const agent = await loginAs(role);
    for (const path of paths) await agent.get(`/api/${path}`).expect(200);
  }
  await request(app).get('/api/products/rates').expect(200);
  await request(app).get(`/api/products/${new mongoose.Types.ObjectId()}`).expect(404);
  await request(app).get('/api/products/nonsense').expect(404);
});
