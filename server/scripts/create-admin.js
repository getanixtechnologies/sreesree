// npm run admin:create -- you@example.com "Your Name"
// Asks for a password (or reads ADMIN_PASSWORD). For an email that exists, sets a new password
// and signs that admin out everywhere.
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { hashPassword } from '../src/auth.js';
import { pool, transaction } from '../src/db.js';

function askHidden(question) {
  process.stdout.write(question);
  const silent = new Writable({ write: (chunk, encoding, done) => done() });
  const rl = createInterface({ input: process.stdin, output: silent, terminal: true });
  return new Promise((resolve) => rl.question('', (answer) => { rl.close(); process.stdout.write('\n'); resolve(answer); }));
}
function fail(message) {
  console.error(message);
  process.exit(1);
}

const email = (process.argv[2] || '').trim().toLowerCase();
const name = (process.argv[3] || email.split('@')[0]).trim();
if (!/^[^\s@]+@[^\s@]+$/.test(email)) fail('Usage: npm run admin:create -- you@example.com "Your Name"');

let password = process.env.ADMIN_PASSWORD;
if (!password) {
  password = await askHidden('New password (at least 10 characters, not shown as you type): ');
  if (password !== await askHidden('Type it again: ')) fail('The two passwords are different.');
}
if (password.length < 10 || password.length > 200) fail('The password must be 10 to 200 characters long.');

try {
  const hash = await hashPassword(password);
  await transaction(async (db) => {
    const { rows: [admin] } = await db.query(
      `INSERT INTO admins (email, name, password_hash) VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, name = EXCLUDED.name RETURNING id`,
      [email, name, hash]);
    await db.query('DELETE FROM admin_sessions WHERE admin_id = $1', [admin.id]);
  });
  console.log(`${email} can now sign in to the admin panel.`);
} catch (err) {
  fail(err.code === '42P01' ? 'The tables are missing. Run "npm run db:setup" first.' : `Could not save the admin: ${err.message || err.code}`);
}
await pool.end();
