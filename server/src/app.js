import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { config } from './config.js';
import { loadUser } from './middleware/auth.js';
import { handleErrors, notFound } from './middleware/errors.js';
import { adminRoutes } from './routes/admin.js';
import { authRoutes } from './routes/auth.js';
import { dashboardRoutes } from './routes/dashboard.js';
import { equipmentRoutes } from './routes/equipment.js';
import { insuranceRoutes } from './routes/insurance.js';
import { orderRoutes } from './routes/orders.js';
import { productRoutes } from './routes/products.js';
import { rentalRoutes } from './routes/rentals.js';

const websiteFolder = fileURLToPath(new URL('../../client/dist', import.meta.url));

export function createApp({ limitRequests = true } = {}) {
  const app = express();
  if (config.isProduction) app.set('trust proxy', 1); // the host's proxy tells us the visitor's address

  // Each request passes through these in order, like stations on a conveyor belt.
  app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: config.isProduction ? [] : null } } }));
  app.use(compression());

  const api = express.Router();
  if (limitRequests) {
    const message = { message: 'Too many requests. Please wait a few minutes.' };
    api.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 600, message }));
    api.use(['/auth/login', '/auth/register'], rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, message }));
  }
  api.get('/health', (req, res) => res.json({ ok: true }));
  api.use(express.json({ limit: '50kb' }), cookieParser(), loadUser);
  api.use('/auth', authRoutes);
  api.use('/products', productRoutes);
  api.use('/orders', orderRoutes);
  api.use('/equipment', equipmentRoutes);
  api.use('/rentals', rentalRoutes);
  api.use('/insurance', insuranceRoutes);
  api.use('/dashboard', dashboardRoutes);
  api.use('/admin', adminRoutes);
  api.use(notFound);
  app.use('/api', api);

  // Once deployed, this same server also hands out the finished React website.
  if (existsSync(websiteFolder)) {
    app.use('/assets', express.static(`${websiteFolder}/assets`, { immutable: true, maxAge: '1y', fallthrough: false }));
    app.use(express.static(websiteFolder));
    app.get('/{*path}', (req, res) => res.sendFile('index.html', { root: websiteFolder }));
  }

  app.use(handleErrors);
  return app;
}
