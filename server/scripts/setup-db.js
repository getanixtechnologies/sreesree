// Creates the database named in DATABASE_URL if it is missing, then its tables. Safe to run again.
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { config } from '../src/config.js';

const url = new URL(config.databaseUrl);
const name = decodeURIComponent(url.pathname.slice(1));

async function connect(connectionString) {
  const client = new pg.Client({ connectionString });
  await client.connect();
  return client;
}

try {
  let client;
  try {
    client = await connect(config.databaseUrl);
  } catch (err) {
    if (err.code !== '3D000') throw err; // 3D000: that database does not exist yet
    url.pathname = '/postgres';
    const root = await connect(url.href);
    await root.query(`CREATE DATABASE ${pg.escapeIdentifier(name)}`);
    await root.end();
    console.log(`Created the database "${name}".`);
    client = await connect(config.databaseUrl);
  }
  await client.query(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  await client.end();
  console.log(`The tables in "${name}" are ready.`);
} catch (err) {
  console.error(err.code === '28P01' ? 'PostgreSQL refused the password in DATABASE_URL (server/.env).'
    : `Could not set up the database: ${err.message || err.code}`);
  process.exit(1);
}
