export class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export function notFound(req, res) {
  res.status(404).json({ error: 'Not found.' });
}

// The database refused or dropped the connection, is restarting, or had no free connection in time.
const isDatabaseDown = (err) => ['ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'ENOTFOUND'].includes(err.code)
  || /^(08|53|57)/.test(err.code || '') || /timeout exceeded when trying to connect|Connection terminated/i.test(err.message);

// Express recognises an error handler by its four arguments.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message, fields: err.fields });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'The request was not valid JSON.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'The request was too large.' });
  console.error(err);
  if (isDatabaseDown(err)) return res.status(503).json({ error: 'We are very busy right now. Please try again in a minute.' });
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
}
