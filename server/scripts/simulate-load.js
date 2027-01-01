// Load test: sends 20,000 registrations through the real API, then checks nothing was lost.
// Usage: set TEST_DATABASE_URL to a database whose name ends in "_test" (it is WIPED), then: npm run test:load
// It starts its own servers on ports 4100 and 4101, so the running site is not touched.
import { spawn } from 'node:child_process';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const TOTAL = Number(process.env.LOAD_TOTAL || 20000);
const url = process.env.TEST_DATABASE_URL;
if (!url || !/_test$/.test(new URL(url).pathname)) {
  console.error('Set TEST_DATABASE_URL to a database whose name ends in "_test". It will be wiped.');
  process.exit(1);
}
const root = fileURLToPath(new URL('..', import.meta.url));
const baseEnv = { ...process.env, DATABASE_URL: url, NODE_ENV: 'production', TRUST_PROXY: '0', WEB_ORIGIN: 'http://localhost:3001' };
process.env.DATABASE_URL = url;

const run = (args) => new Promise((ok, no) => spawn(process.execPath, args, { cwd: root, env: baseEnv, stdio: 'ignore' })
  .on('exit', (code) => (code ? no(new Error(`${args} failed`)) : ok())));
await run(['scripts/setup-db.js']);
const { query, pool } = await import('../src/db.js');
const { hashPassword } = await import('../src/auth.js');
const PASSWORD = 'load-test-database-only';
await query('TRUNCATE registrations, admins RESTART IDENTITY CASCADE');
await query('INSERT INTO admins (email, name, password_hash) VALUES ($1, $2, $3)', ['load@example.com', 'Load', await hashPassword(PASSWORD)]);

const servers = [];
async function serve(port, extra) {
  const child = spawn(process.execPath, ['src/index.js'], { cwd: root, env: { ...baseEnv, PORT: String(port), ...extra }, stdio: ['ignore', 'ignore', 'inherit'] });
  servers.push(child);
  for (let i = 0; i < 100; i++) {
    const r = await send(port, 'GET', '/api/health');
    if (r.status === 200) return;
    await new Promise((r2) => setTimeout(r2, 100));
  }
  throw new Error('The server did not start.');
}

const agent = new http.Agent({ keepAlive: true });
let cookie = '';
function send(port, method, path, body, useAgent = agent) {
  const started = performance.now();
  const data = body && JSON.stringify(body);
  return new Promise((resolve) => {
    const req = http.request({ host: '127.0.0.1', port, method, path, agent: useAgent, timeout: 30000,
      headers: { ...(data && { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }), ...(cookie && { Cookie: cookie }) } }, (res) => {
      const parts = [];
      res.on('data', (c) => parts.push(c));
      res.on('end', () => resolve({ status: res.statusCode, ms: performance.now() - started, body: Buffer.concat(parts).toString(), headers: res.headers }));
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', (err) => resolve({ status: err.code || err.message, ms: performance.now() - started, body: '' }));
    req.end(data);
  });
}
const DISTRICTS = ['Ernakulam', 'Thrissur', 'Kollam', 'Kozhikode', 'Kottayam', 'Palakkad', 'Outside Kerala'];
const person = (i) => ({
  name: `Load Person ${i}`, age: 18 + (i % 18), gender: i % 2 ? 'Male' : 'Female', phone: String(6000000000 + i), email: `load${i}@example.com`,
  district: DISTRICTS[i % 7], place: `College ${i % 300}`, before: i % 3 ? 'Not yet' : 'Yes', agree: true, source: i % 5 ? 'online' : 'spot',
});
async function many(count, workers, job) {
  const results = [];
  let next = 0;
  const started = performance.now();
  await Promise.all(Array.from({ length: workers }, async () => { while (next < count) results.push(await job(next++)); }));
  return { results, seconds: (performance.now() - started) / 1000 };
}
function report(label, { results, seconds }) {
  const ms = results.map((r) => r.ms).sort((a, b) => a - b);
  const at = (p) => ms[Math.min(ms.length - 1, Math.floor(ms.length * p))].toFixed(0);
  const codes = {};
  for (const r of results) codes[r.status] = (codes[r.status] || 0) + 1;
  console.log(`${label}\n   ${results.length} in ${seconds.toFixed(1)}s = ${(results.length / seconds).toFixed(0)}/s | median ${at(0.5)} ms, p95 ${at(0.95)}, p99 ${at(0.99)}, slowest ${at(1)} | answers ${JSON.stringify(codes)}`);
  return codes;
}
const problems = [];
const expect = (ok, what) => { console.log(`   ${ok ? 'PASS' : 'FAIL'} ${what}`); if (!ok) problems.push(what); };

try {
  await serve(4100, { REGISTRATIONS_PER_MINUTE: '100000000' });
  const register = (i) => send(4100, 'POST', '/api/registrations', person(i));
  let accepted = 0;

  const spike = Math.min(2000, TOTAL / 2);
  let codes = report(`1. Spike: ${spike} people press Register at the same moment`, await many(spike, spike, register));
  accepted += codes[201] || 0;
  expect(codes[201] === spike, 'every one was saved');

  const login = await send(4100, 'POST', '/api/admin/login', { email: 'load@example.com', password: PASSWORD });
  cookie = login.headers['set-cookie'][0].split(';')[0];
  const admin = (qs) => send(4100, 'GET', `/api/admin/${qs}`);

  let busy = true;
  const seen = [];
  const watching = (async () => { while (busy) { seen.push(await admin('registrations?q=person%201'), await admin('stats')); await new Promise((r) => setTimeout(r, 200)); } })();
  const bulk = await many(TOTAL - spike, 100, (i) => register(i + spike));
  busy = false;
  await watching;
  codes = report(`2. Steady flood: the other ${TOTAL - spike}, 100 at a time, while an admin uses the panel`, bulk);
  accepted += codes[201] || 0;
  expect(codes[201] === TOTAL - spike, 'every one was saved');
  report('   Admin search and counts during that flood', { results: seen, seconds: bulk.seconds });

  console.log('3. Same person sent 200 times at once');
  const twins = await many(200, 200, () => register(TOTAL + 1));
  expect(twins.results.filter((r) => r.status === 201).length === 1 && twins.results.filter((r) => r.status === 409).length === 199, 'saved exactly once, 199 told "already registered"');
  accepted++;

  console.log('4. Nothing lost or mixed up');
  const { rows: [n] } = await query(`SELECT count(*)::int AS saved, count(DISTINCT code)::int AS codes,
    (SELECT count(*)::int FROM registration_status_history) AS history,
    count(*) FILTER (WHERE phone = (6000000000 + split_part(full_name, ' ', 3)::int)::text)::int AS matched FROM registrations`);
  console.log(`   accepted ${accepted}, in database ${n.saved}, different codes ${n.codes}, history rows ${n.history}`);
  expect([n.saved, n.codes, n.history, n.matched].every((v) => v === accepted), 'every accepted registration is stored correctly with its own code');

  console.log(`5. Admin panel with ${n.saved} registrations (one at a time)`);
  for (const [label, path] of [['first page', 'registrations'], ['last page', `registrations?page=${Math.ceil(n.saved / 25)}`], ['search a name', 'registrations?q=person%201999'],
    ['filter and sort', 'registrations?district=Ernakulam&sort=name&order=asc'], ['counts', 'stats'], ['export all to CSV', 'registrations/export.csv']]) {
    const tries = [];
    for (let i = 0; i < 5; i++) tries.push(await admin(path));
    const worst = Math.max(...tries.map((t) => t.ms));
    expect(tries.every((t) => t.status === 200) && worst < 1500, `${label}: slowest of 5 was ${worst.toFixed(0)} ms${path.endsWith('csv') ? `, ${tries[0].body.trim().split('\r\n').length - 1} rows` : ''}`);
  }

  await serve(4101, { REGISTRATIONS_PER_MINUTE: process.env.REGISTRATIONS_PER_MINUTE || '' });
  const shared = await many(500, 50, (i) => send(4101, 'POST', '/api/registrations', person(TOTAL + 10 + i)));
  codes = report('6. Default settings: 500 people behind one shared IP address within a minute', shared);
  expect(!codes[429], `nobody was turned away (${codes[429] || 0} were)`);
} finally {
  for (const s of servers) s.kill();
  agent.destroy();
  await pool.end();
}
console.log(problems.length ? `\n${problems.length} problem(s):\n- ${problems.join('\n- ')}` : '\nAll checks passed.');
process.exit(problems.length ? 1 : 0);
