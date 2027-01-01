import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const envFile = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile); // real environment variables win over the file

const env = process.env;
if (!env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Copy server/.env.example to server/.env and fill it in.');
  process.exit(1);
}

const number = (value, fallback) => (Number.isFinite(Number(value)) && value !== '' ? Number(value) : fallback);

export const config = {
  databaseUrl: env.DATABASE_URL,
  port: number(env.PORT, 4000),
  host: env.HOST || undefined, // undefined: reachable from other computers too
  webOrigins: (env.WEB_ORIGIN || 'http://localhost:3001').split(',').map((s) => s.trim()).filter(Boolean),
  production: env.NODE_ENV === 'production',
  trustProxy: number(env.TRUST_PROXY, 0),
  registrationsPerMinute: number(env.REGISTRATIONS_PER_MINUTE, 1000),
  sessionHours: 12,
};
