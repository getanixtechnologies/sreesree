import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { config } from './config.js';
import { query } from './db.js';
import { errorHandler, notFound } from './errors.js';
import { adminRoutes } from './routes/admin.js';
import { publicRoutes } from './routes/public.js';

export const app = express();
app.set('trust proxy', config.trustProxy);
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      upgradeInsecureRequests: config.production ? [] : null,
    },
  },
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // CORS decides who may read the API
}));
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());

app.get('/api/health', async (req, res) => {
  await query('SELECT 1');
  res.json({ ok: true });
});
app.use('/api/admin', adminRoutes);
app.use('/api', publicRoutes);

app.use('/admin', express.static(fileURLToPath(new URL('../admin', import.meta.url))));
app.get('/', (req, res) => res.redirect('/admin/'));

app.use(notFound);
app.use(errorHandler);
