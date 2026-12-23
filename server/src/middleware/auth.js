import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { HttpError } from '../lib/HttpError.js';
import { User } from '../models/User.js';

const COOKIE = 'krishikare_token';
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true, // page JavaScript can't read it, so injected scripts can't steal it
  sameSite: 'lax', // other websites can't send it along with their own requests
  secure: config.isProduction, // only travels over https once deployed
};

// After a correct login the server signs a small token (JWT). The browser
// sends it back with each request, which proves who is asking.
export function startSession(res, user) {
  const token = jwt.sign({ sub: user.id }, config.jwtSecret, { expiresIn: '7d' });
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: WEEK_MS });
}

export function endSession(res) {
  res.clearCookie(COOKIE, cookieOptions);
}

// Puts the logged-in user on req.user, or null for a visitor.
export async function loadUser(req, res, next) {
  req.user = null;
  const token = req.cookies[COOKIE];
  if (token) {
    try {
      const { sub } = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
      const user = await User.findById(sub);
      if (user && !user.suspended) req.user = user;
    } catch (error) {
      if (!(error instanceof jwt.JsonWebTokenError)) throw error;
    }
  }
  next();
}

// Role-based access control. allow() = any logged-in user,
// allow('farmer') = farmers only, allow('farmer', 'admin') = either.
export function allow(...roles) {
  return (req, res, next) => {
    if (!req.user) throw new HttpError(401, 'Please log in first.');
    if (roles.length && !roles.includes(req.user.role)) {
      throw new HttpError(403, `This is only available to ${roles.join(' and ')} accounts.`);
    }
    next();
  };
}
