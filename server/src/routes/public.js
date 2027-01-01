import { randomInt } from 'node:crypto';
import { Router } from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { config } from '../config.js';
import { query } from '../db.js';
import { HttpError } from '../errors.js';
import { validateRegistration } from '../validate.js';

const LETTERS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // no 0/O or 1/I/L to mix up at the desk
const newCode = () => 'VB-' + Array.from({ length: 6 }, () => LETTERS[randomInt(LETTERS.length)]).join('');

const INSERT = `
  WITH saved AS (
    INSERT INTO registrations
      (code, full_name, age, gender, phone, email, district_id, institution, attended_program, source)
    SELECT $1, $2, $3, $4, $5, $6, d.id, $8, $9, $10 FROM districts d WHERE d.name = $7
    RETURNING *
  ), logged AS (
    INSERT INTO registration_status_history (registration_id, to_status) SELECT id, status FROM saved
  )
  SELECT code, full_name, status, created_at FROM saved`;

async function save(data) {
  for (let attempt = 1; ; attempt++) {
    try {
      const { rows } = await query(INSERT, [
        newCode(), data.name, data.age, data.gender, data.phone, data.email,
        data.district, data.place, data.before === 'Yes', data.source,
      ]);
      return rows[0];
    } catch (err) {
      if (err.code !== '23505') throw err;
      if (err.constraint === 'registrations_code_key' && attempt < 5) continue; // code taken: draw another
      if (err.constraint === 'registrations_person_key') {
        throw new HttpError(409, 'This person is already registered with this WhatsApp number.', {
          phone: 'This name and number are already registered.',
        });
      }
      throw err;
    }
  }
}

export const publicRoutes = Router();
publicRoutes.use(cors({ origin: config.webOrigins, methods: ['POST'], maxAge: 600 }));

const limiter = rateLimit({
  windowMs: 60_000,
  limit: config.registrationsPerMinute,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many registrations at once. Please wait a minute and try again.' },
});

publicRoutes.post('/registrations', limiter, async (req, res) => {
  const { data, errors, ok } = validateRegistration(req.body);
  if (!ok) throw new HttpError(422, 'Please check the highlighted answers.', errors);
  const row = await save(data);
  if (!row) throw new HttpError(422, 'Please check the highlighted answers.', { district: 'Please choose your district.' });
  res.status(201).json({
    registration: { code: row.code, name: row.full_name, status: row.status, createdAt: row.created_at },
  });
});
