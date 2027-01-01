import pg from 'pg';
import { config } from './config.js';

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  max: 10,
  connectionTimeoutMillis: 15_000, // in a rush, wait this long for a turn, then say so instead of hanging
  statement_timeout: 15_000,
});
pool.on('error', (err) => console.error('Idle database connection failed:', err.message));

export const query = (text, params) => pool.query(text, params);

/** Runs `work` in one transaction: everything is saved, or nothing is. */
export async function transaction(work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
