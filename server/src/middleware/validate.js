import mongoose from 'mongoose';
import { HttpError } from '../lib/HttpError.js';

// Checks incoming data against a zod schema before a route uses it.
export function parse(schema, data) {
  const result = schema.safeParse(data ?? {});
  if (result.success) return result.data;

  const fields = {};
  for (const issue of result.error.issues) fields[issue.path.join('.') || 'form'] ??= issue.message;
  throw new HttpError(400, Object.values(fields)[0], fields);
}

export function checkId(req, res, next, id) {
  if (!mongoose.isObjectIdOrHexString(id)) throw new HttpError(404, 'Not found.');
  next();
}
