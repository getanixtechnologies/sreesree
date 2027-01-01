// Runs the real API against a real, separate database.
// TEST_DATABASE_URL must point at a database whose name ends in "_test": its registrations are wiped.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const url = process.env.TEST_DATABASE_URL;
if (!url || !/_test$/.test(new URL(url).pathname)) {
  throw new Error('Set TEST_DATABASE_URL to a database whose name ends in "_test".');
}
Object.assign(process.env, {
  DATABASE_URL: url, REGISTRATIONS_PER_MINUTE: '1000', WEB_ORIGIN: 'http://localhost:3001', NODE_ENV: 'test', TRUST_PROXY: '0',
});
execFileSync(process.execPath, [fileURLToPath(new URL('../scripts/setup-db.js', import.meta.url))]);

const { app } = await import('../src/app.js');
const { pool, query } = await import('../src/db.js');
const { hashPassword } = await import('../src/auth.js');

const EMAIL = 'tester@example.com', PASSWORD = 'only-for-the-test-database';
let server, base, cookie;

before(async () => {
  await query('TRUNCATE registrations, admins RESTART IDENTITY CASCADE');
  await query('INSERT INTO admins (email, name, password_hash) VALUES ($1, $2, $3)', [EMAIL, 'Tester', await hashPassword(PASSWORD)]);
  await new Promise((resolve) => { server = app.listen(0, resolve); });
  base = `http://localhost:${server.address().port}`;
});
after(async () => {
  server.closeAllConnections();
  server.close();
  await pool.end();
});

const call = async (path, { method = 'GET', body, headers = {}, signedIn = true } = {}) => {
  const res = await fetch(base + path, {
    method,
    headers: { ...(body !== undefined && { 'Content-Type': 'application/json' }), ...(signedIn && cookie && { Cookie: cookie }), ...headers },
    body: typeof body === 'string' ? body : body && JSON.stringify(body),
  });
  const raw = await res.text();
  return { status: res.status, headers: res.headers, raw, json: raw.startsWith('{') ? JSON.parse(raw) : null };
};
const person = (extra = {}) => ({
  name: 'Anu Mathew', age: '21', gender: 'Female', phone: '+91 98470 12345', email: 'Anu@Example.com',
  district: 'Ernakulam', place: 'CUSAT', before: 'Not yet', agree: true, ...extra,
});
const register = (extra) => call('/api/registrations', { method: 'POST', body: person(extra) });

test('saves a valid registration, tidied up', async () => {
  const { status, json } = await register();
  assert.equal(status, 201);
  assert.match(json.registration.code, /^VB-[2-9A-HJKMNP-Z]{6}$/);
  const { rows: [row] } = await query('SELECT * FROM registrations WHERE code = $1', [json.registration.code]);
  assert.equal(row.phone, '9847012345');
  assert.equal(row.email, 'anu@example.com');
  assert.equal(row.status, 'confirmed');
  assert.equal(row.source, 'online');
  const { rows: history } = await query('SELECT * FROM registration_status_history WHERE registration_id = $1', [row.id]);
  assert.equal(history.length, 1);
});

test('refuses the same person twice, but lets a friend share the number', async () => {
  assert.equal((await register({ name: 'anu  mathew' })).status, 409);
  assert.equal((await register({ name: 'Ben Thomas', source: 'spot', gender: 'Male', age: 34, district: 'Kollam' })).status, 201);
});

test('names every wrong answer', async () => {
  const { status, json } = await call('/api/registrations', { method: 'POST', body: {} });
  assert.equal(status, 422);
  assert.deepEqual(Object.keys(json.fields).sort(), ['age', 'agree', 'before', 'district', 'email', 'gender', 'name', 'phone', 'place']);
  for (const [bad, field] of [
    [{ age: '21.5' }, 'age'], [{ age: '4' }, 'age'], [{ phone: '1234567890' }, 'phone'], [{ email: 'nope' }, 'email'],
    [{ district: 'Atlantis' }, 'district'], [{ gender: ['Male'] }, 'gender'], [{ agree: 'yes' }, 'agree'],
    [{ name: { a: 1 } }, 'name'], [{ place: 'x'.repeat(121) }, 'place'], [{ source: 'vip' }, 'source'],
  ]) {
    const r = await register(bad);
    assert.equal(r.status, 422, JSON.stringify(bad));
    assert.ok(r.json.fields[field], field);
  }
});

test('handles broken and awkward input without a server error', async () => {
  assert.equal((await call('/api/registrations', { method: 'POST', body: '{oops' })).status, 400);
  assert.equal((await register({ place: 'a'.repeat(30000) })).status, 413);
  assert.equal((await register({ name: 'Nul\u0000 Byte', phone: '9000000001' })).status, 201);
  assert.equal((await register({ name: "Robert'); DROP TABLE registrations;--", phone: '9000000002' })).status, 201);
});

test('only the public site may call the API from a browser', async () => {
  const preflight = (origin) => call('/api/registrations', { method: 'OPTIONS', headers: { Origin: origin, 'Access-Control-Request-Method': 'POST' } });
  const allowed = await preflight('http://localhost:3001');
  assert.equal(allowed.headers.get('access-control-allow-origin'), 'http://localhost:3001');
  const other = await preflight('https://evil.example');
  assert.equal(other.headers.get('access-control-allow-origin'), null);
});

test('admin routes are closed without a session', async () => {
  for (const path of ['me', 'stats', 'registrations', 'registrations/1', 'registrations/export.csv']) {
    assert.equal((await call(`/api/admin/${path}`)).status, 401, path);
  }
  assert.equal((await call('/api/admin/registrations/1/status', { method: 'PATCH', body: { status: 'confirmed' } })).status, 401);
  assert.equal((await call('/api/admin/me', { headers: { Cookie: 'vibes_admin=made-up' } })).status, 401);
});

test('signs in with the right password only', async () => {
  const login = (body) => call('/api/admin/login', { method: 'POST', body });
  assert.equal((await login({ email: EMAIL, password: 'wrong-password' })).status, 401);
  assert.equal((await login({ email: 'nobody@example.com', password: PASSWORD })).status, 401);
  assert.equal((await login({ email: { a: 1 }, password: PASSWORD })).status, 400);
  const good = await login({ email: ' Tester@Example.com ', password: PASSWORD });
  assert.equal(good.status, 200);
  const set = good.headers.get('set-cookie');
  assert.match(set, /HttpOnly/);
  assert.match(set, /SameSite=Strict/);
  cookie = set.split(';')[0];
  const { rows } = await query('SELECT token_hash FROM admin_sessions');
  assert.ok(!rows.some((row) => cookie.includes(row.token_hash)), 'the raw token is never stored');
  assert.equal((await call('/api/admin/me')).json.admin.email, EMAIL);
});

test('searches, filters, sorts and pages', async () => {
  const list = async (qs) => (await call(`/api/admin/registrations?${qs}`)).json;
  assert.equal((await list('')).total, 4);
  assert.equal((await list('q=mathew')).total, 1);
  assert.equal((await list('q=98470 12345')).total, 2);
  assert.equal((await list('q=%25')).total, 0, 'a % is searched for, not a wildcard');
  assert.equal((await list('source=spot')).registrations[0].name, 'Ben Thomas');
  assert.equal((await list('district=Kollam&gender=Male')).total, 1);
  assert.equal((await list('sort=age&order=desc')).registrations[0].age, 34);
  const page2 = await list('pageSize=3&page=2');
  assert.equal(page2.registrations.length, 1);
  assert.equal(page2.pages, 2);
  assert.equal((await call('/api/admin/registrations?status=bogus')).status, 400);
  assert.equal((await call('/api/admin/registrations?from=2027-02-31')).status, 400);
  assert.equal((await call('/api/admin/registrations?sort=constructor;drop')).status, 200);
});

test('date filters use days in Kerala', async () => {
  // 20:00 UTC on 1 January is already 01:30 on 2 January in Kerala
  await query(`UPDATE registrations SET created_at = '2027-01-01T20:00:00Z' WHERE full_name = 'Ben Thomas'`);
  const total = async (qs) => (await call(`/api/admin/registrations?${qs}`)).json.total;
  assert.equal(await total('from=2027-01-02&to=2027-01-02'), 1);
  assert.equal(await total('from=2027-01-01&to=2027-01-01'), 0);
});

test('changes a status and keeps its history', async () => {
  const patch = (id, body) => call(`/api/admin/registrations/${id}/status`, { method: 'PATCH', body });
  const { status, json } = await patch(1, { status: 'checked_in', note: 'At gate 2' });
  assert.equal(status, 200);
  assert.equal(json.registration.status, 'checked_in');
  assert.deepEqual(json.history.map((h) => [h.from, h.to, h.by]), [['confirmed', 'checked_in', 'Tester'], [null, 'confirmed', null]]);
  assert.equal((await patch(1, { status: 'checked_in' })).status, 409);
  assert.equal((await patch(1, { status: 'nope' })).status, 422);
  assert.equal((await patch(99999, { status: 'confirmed' })).status, 404);
  assert.equal((await call('/api/admin/registrations/abc')).status, 404);
  const stats = (await call('/api/admin/stats')).json;
  assert.deepEqual([stats.total, stats.confirmed, stats.checked_in, stats.pending, stats.spot], [4, 3, 1, 0, 1]);
});

test('exports the filtered rows as safe CSV', async () => {
  await register({ name: '=HYPERLINK("http://evil")', phone: '9000000003', place: 'കൊച്ചി, Kochi' });
  const { headers, raw } = await call('/api/admin/registrations/export.csv?q=evil');
  assert.match(headers.get('content-disposition'), /vibes-registrations-\d{4}-\d{2}-\d{2}\.csv/);
  const lines = raw.trim().split('\r\n');
  assert.equal(lines.length, 2);
  assert.ok(lines[1].includes(`"'=HYPERLINK(""http://evil"")"`));
  assert.ok(lines[1].includes('"കൊച്ചി, Kochi"'));
});

test('signing out ends the session', async () => {
  assert.equal((await call('/api/admin/logout', { method: 'POST' })).status, 204);
  assert.equal((await call('/api/admin/me')).status, 401);
});

test('repeated wrong passwords are slowed down', async () => {
  let last;
  for (let i = 0; i < 11; i++) last = await call('/api/admin/login', { method: 'POST', body: { email: EMAIL, password: 'guess' + i } });
  assert.equal(last.status, 429);
});
