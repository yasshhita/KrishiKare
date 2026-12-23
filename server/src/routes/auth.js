import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { User } from '../models/User.js';
import { HttpError } from '../lib/HttpError.js';
import { allow, endSession, startSession } from '../middleware/auth.js';
import { parse } from '../middleware/validate.js';

export const authRoutes = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(60),
  email: z.email('Enter a valid email address.').max(120),
  // bcrypt only reads the first 72 bytes of a password
  password: z.string().min(8, 'Use at least 8 characters.').max(72, 'Use at most 72 characters.'),
  role: z.enum(['farmer', 'buyer'], 'Choose farmer or buyer.'), // nobody can sign up as admin
  state: z.string().trim().min(2, 'Enter your state.').max(40),
  district: z.string().trim().min(2, 'Enter your district.').max(40),
});

authRoutes.post('/register', async (req, res) => {
  const { password, ...details } = parse(registerSchema, req.body);
  const passwordHash = await bcrypt.hash(password, 10);
  try {
    const user = await User.create({ ...details, passwordHash });
    startSession(res, user);
    res.status(201).json({ user: user.toPublic() });
  } catch (error) {
    if (error.code === 11000) throw new HttpError(409, 'An account with this email already exists.');
    throw error;
  }
});

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Enter your email address.').max(120),
  password: z.string().min(1, 'Enter your password.').max(72),
});

authRoutes.post('/login', async (req, res) => {
  const { email, password } = parse(loginSchema, req.body);
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  const correct = user && (await bcrypt.compare(password, user.passwordHash));
  // One message for both cases, so nobody can find out which emails are registered.
  if (!correct) throw new HttpError(401, 'That email and password do not match.');
  if (user.suspended) throw new HttpError(403, 'This account has been suspended.');
  startSession(res, user);
  res.json({ user: user.toPublic() });
});

// One-click demo accounts, so a visitor can look around without signing up.
authRoutes.post('/demo', async (req, res) => {
  const { role } = parse(z.object({ role: z.enum(['farmer', 'buyer', 'admin']) }), req.body);
  const user = await User.findOne({ isDemo: true, role });
  if (!user) throw new HttpError(404, 'The demo account is not set up yet.');
  startSession(res, user);
  res.json({ user: user.toPublic() });
});

authRoutes.post('/logout', (req, res) => {
  endSession(res);
  res.status(204).end();
});

authRoutes.get('/me', (req, res) => {
  res.json({ user: req.user?.toPublic() ?? null });
});

authRoutes.patch('/me', allow(), async (req, res) => {
  if (req.user.isDemo) throw new HttpError(403, 'Demo accounts cannot be edited.');
  const changes = parse(registerSchema.pick({ name: true, state: true, district: true }), req.body);
  Object.assign(req.user, changes);
  await req.user.save();
  res.json({ user: req.user.toPublic() });
});
