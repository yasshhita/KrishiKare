import { HttpError } from '../lib/HttpError.js';

export function notFound(req, res) {
  res.status(404).json({ message: 'There is no such API endpoint.' });
}

// Express recognises an error handler by its four parameters.
export function handleErrors(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof HttpError) {
    return res.status(error.status).json({ message: error.message, fields: error.fields });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'The request was not valid JSON.' });
  }
  console.error(error); // full details stay in the server log
  res.status(500).json({ message: 'Something went wrong on our side. Please try again.' });
}
