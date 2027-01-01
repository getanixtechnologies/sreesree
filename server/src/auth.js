import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { config } from './config.js';
import { query } from './db.js';
import { HttpError } from './errors.js';

const scrypt = promisify(scryptCallback);
const COST = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
export const COOKIE = 'vibes_admin';

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 32, COST);
  return `${salt.toString('hex')}:${key.toString('hex')}`;
}

async function verifyPassword(password, stored) {
  const [salt, key] = stored.split(':').map((part) => Buffer.from(part, 'hex'));
  return timingSafeEqual(await scrypt(password, salt, 32, COST), key);
}

// Checked when the email is unknown, so both kinds of failure take the same time.
const decoy = hashPassword(randomBytes(16).toString('hex'));
const hashToken = (token) => createHash('sha256').update(token).digest('hex');

const cookieOptions = () => ({
  httpOnly: true, // page scripts cannot read it
  sameSite: 'strict', // other sites cannot make the browser send it
  secure: config.production,
  path: '/',
});

export async function signIn(req, res) {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!email || !password || password.length > 200 || email.includes('\0')) {
    throw new HttpError(400, 'Please enter your email and password.');
  }

  const { rows: [admin] } = await query('SELECT id, name, email, password_hash FROM admins WHERE email = $1', [email]);
  const correct = await verifyPassword(password, admin ? admin.password_hash : await decoy);
  if (!admin || !correct) throw new HttpError(401, 'That email and password do not match.');

  const token = randomBytes(32).toString('base64url');
  await query('DELETE FROM admin_sessions WHERE expires_at < now()');
  await query(
    `INSERT INTO admin_sessions (token_hash, admin_id, expires_at) VALUES ($1, $2, now() + make_interval(hours => $3))`,
    [hashToken(token), admin.id, config.sessionHours],
  );
  await query('UPDATE admins SET last_login_at = now() WHERE id = $1', [admin.id]);
  res.cookie(COOKIE, token, { ...cookieOptions(), maxAge: config.sessionHours * 3600 * 1000 });
  res.json({ admin: { name: admin.name, email: admin.email } });
}

export async function signOut(req, res) {
  const token = req.cookies?.[COOKIE];
  if (token) await query('DELETE FROM admin_sessions WHERE token_hash = $1', [hashToken(token)]);
  res.clearCookie(COOKIE, cookieOptions());
  res.status(204).end();
}

export async function requireAdmin(req, res, next) {
  const token = req.cookies?.[COOKIE];
  if (typeof token !== 'string' || !token) throw new HttpError(401, 'Please sign in.');
  const { rows: [admin] } = await query(
    `SELECT a.id, a.name, a.email FROM admin_sessions s JOIN admins a ON a.id = s.admin_id
     WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [hashToken(token)],
  );
  if (!admin) throw new HttpError(401, 'Your session has ended. Please sign in again.');
  req.admin = admin;
  next();
}
