import { app } from './app.js';
import { config } from './config.js';
import { pool } from './db.js';

const server = app.listen(config.port, config.host, (err) => {
  if (err) {
    console.error(err.code === 'EADDRINUSE' ? `Port ${config.port} is already in use. Set another PORT in server/.env.` : err);
    process.exit(1);
  }
  console.log(`API:         http://localhost:${config.port}/api/health`);
  console.log(`Admin panel: http://localhost:${config.port}/admin/`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => pool.end().then(() => process.exit(0))));
}
