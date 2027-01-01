import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { requireAdmin, signIn, signOut } from '../auth.js';
import { toCsv } from '../csv.js';
import { query, transaction } from '../db.js';
import { HttpError } from '../errors.js';
import { clean, GENDERS, SOURCES, STATUSES } from '../validate.js';

const ZONE = 'Asia/Kolkata'; // "today" and the date filters mean days in Kerala
const SORTS = {
  created_at: 'r.created_at', name: 'lower(r.full_name)', age: 'r.age', district: 'd.name',
  status: 'r.status', source: 'r.source', code: 'r.code',
};
const FIELDS = `r.id, r.code, r.full_name AS name, r.age, r.gender, r.phone, r.email, d.name AS district,
  r.institution AS place, r.attended_program AS "attendedProgram", r.source, r.status,
  r.consented_at AS "consentedAt", r.created_at AS "createdAt", r.updated_at AS "updatedAt"`;
const FROM = 'FROM registrations r JOIN districts d ON d.id = r.district_id';

const text = (value) => (typeof value === 'string' ? clean(value).slice(0, 120) : '');
const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))
  && new Date(value).toISOString().startsWith(value);

/** Turns the query string into a WHERE clause. Values are always passed as parameters. */
function filters(q) {
  const where = [], params = [];
  const add = (sql, value) => { params.push(value); where.push(sql.replaceAll('?', `$${params.length}`)); };

  const search = text(q.q);
  if (search) {
    const like = (value) => `%${value.replace(/[\\%_]/g, '\\$&')}%`;
    const digits = search.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
    const asPhone = digits.length >= 3 && /^[\d\s+()-]+$/.test(search);
    if (asPhone) add('r.phone LIKE ?', like(digits));
    else add('(r.full_name ILIKE ? OR r.email ILIKE ? OR r.institution ILIKE ? OR r.code ILIKE ?)', like(search));
  }
  const choice = (value, allowed, sql, label) => {
    if (!value) return;
    if (!allowed.includes(value)) throw new HttpError(400, `Unknown ${label}.`);
    add(sql, value);
  };
  choice(text(q.status), STATUSES, 'r.status = ?', 'status');
  choice(text(q.source), SOURCES, 'r.source = ?', 'source');
  choice(text(q.gender), GENDERS, 'r.gender = ?', 'gender');
  if (text(q.district)) add('d.name = ?', text(q.district));

  for (const [key, sql] of [
    ['from', `r.created_at >= (?::date)::timestamp AT TIME ZONE '${ZONE}'`],
    ['to', `r.created_at < (?::date + 1)::timestamp AT TIME ZONE '${ZONE}'`],
  ]) {
    const value = text(q[key]);
    if (!value) continue;
    if (!isDate(value)) throw new HttpError(400, 'Please use a date like 2027-02-15.');
    add(sql, value);
  }
  return { where: where.length ? `WHERE ${where.join(' AND ')}` : '', params };
}

function ordering(q) {
  const column = Object.hasOwn(SORTS, q.sort) ? SORTS[q.sort] : SORTS.created_at;
  const direction = q.order === 'asc' ? 'ASC' : 'DESC';
  return `ORDER BY ${column} ${direction}, r.id ${direction}`;
}

const wholeNumber = (value, fallback, max) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? Math.min(n, max) : fallback;
};
const idFrom = (req) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw new HttpError(404, 'Registration not found.');
  return id;
};

async function details(id) {
  const [{ rows: [registration] }, { rows: history }] = await Promise.all([
    query(`SELECT ${FIELDS} ${FROM} WHERE r.id = $1`, [id]),
    query(
      `SELECT h.from_status AS "from", h.to_status AS "to", h.note, h.changed_at AS "at", a.name AS "by"
       FROM registration_status_history h LEFT JOIN admins a ON a.id = h.changed_by
       WHERE h.registration_id = $1 ORDER BY h.changed_at DESC, h.id DESC`, [id]),
  ]);
  if (!registration) throw new HttpError(404, 'Registration not found.');
  return { registration, history };
}

export const adminRoutes = Router();
adminRoutes.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

adminRoutes.post('/login', rateLimit({
  windowMs: 15 * 60_000,
  limit: 10,
  skipSuccessfulRequests: true, // only failed tries count
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many tries. Please wait 15 minutes.' },
}), signIn);
adminRoutes.post('/logout', signOut);

adminRoutes.use(requireAdmin); // everything below needs a signed-in admin

adminRoutes.get('/me', (req, res) => res.json({ admin: { name: req.admin.name, email: req.admin.email } }));

adminRoutes.get('/stats', async (req, res) => {
  const { rows: [stats] } = await query(`
    SELECT count(*)::int AS total,
      count(*) FILTER (WHERE status = 'pending')::int AS pending,
      count(*) FILTER (WHERE status = 'confirmed')::int AS confirmed,
      count(*) FILTER (WHERE status = 'checked_in')::int AS checked_in,
      count(*) FILTER (WHERE status = 'cancelled')::int AS cancelled,
      count(*) FILTER (WHERE source = 'spot')::int AS spot,
      count(*) FILTER (WHERE (created_at AT TIME ZONE '${ZONE}')::date = (now() AT TIME ZONE '${ZONE}')::date)::int AS today
    FROM registrations`);
  res.json(stats);
});

adminRoutes.get('/registrations', async (req, res) => {
  const { where, params } = filters(req.query);
  const pageSize = wholeNumber(req.query.pageSize, 25, 100);
  const page = wholeNumber(req.query.page, 1, 1_000_000);
  const [{ rows: [{ total }] }, { rows }] = await Promise.all([
    query(`SELECT count(*)::int AS total ${FROM} ${where}`, params),
    query(`SELECT ${FIELDS} ${FROM} ${where} ${ordering(req.query)}
           LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`, params),
  ]);
  res.json({ registrations: rows, total, page, pageSize, pages: Math.max(1, Math.ceil(total / pageSize)) });
});

adminRoutes.get('/registrations/export.csv', async (req, res) => {
  const { where, params } = filters(req.query);
  const { rows } = await query(
    `SELECT ${FIELDS}, to_char(r.created_at AT TIME ZONE '${ZONE}', 'YYYY-MM-DD HH24:MI') AS registered
     ${FROM} ${where} ${ordering(req.query)}`, params);
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(new Date());
  res.attachment(`vibes-registrations-${day}.csv`);
  res.type('text/csv; charset=utf-8').send(toCsv([
    ['Code', 'code'], ['Full name', 'name'], ['Age', 'age'], ['Gender', 'gender'], ['WhatsApp number', 'phone'],
    ['Email', 'email'], ['District', 'district'], ['Institution or organisation', 'place'],
    ['Done an Art of Living program', (r) => (r.attendedProgram ? 'Yes' : 'Not yet')],
    ['Type', 'source'], ['Status', 'status'], ['Registered at (IST)', 'registered'],
  ], rows));
});

adminRoutes.get('/registrations/:id', async (req, res) => res.json(await details(idFrom(req))));

adminRoutes.patch('/registrations/:id/status', async (req, res) => {
  const id = idFrom(req), status = req.body?.status, note = clean(req.body?.note);
  if (!STATUSES.includes(status)) throw new HttpError(422, 'Please choose a status.');
  if (note.length > 300) throw new HttpError(422, 'Please keep the note under 300 letters.');

  await transaction(async (db) => {
    const { rows: [current] } = await db.query('SELECT status FROM registrations WHERE id = $1 FOR UPDATE', [id]);
    if (!current) throw new HttpError(404, 'Registration not found.');
    if (current.status === status) throw new HttpError(409, 'It already has this status. Someone may have just changed it.');
    await db.query('UPDATE registrations SET status = $2, updated_at = now() WHERE id = $1', [id, status]);
    await db.query(
      `INSERT INTO registration_status_history (registration_id, from_status, to_status, note, changed_by)
       VALUES ($1, $2, $3, $4, $5)`, [id, current.status, status, note || null, req.admin.id]);
  });
  res.json(await details(id));
});
