import './src/env.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { all } from './src/db.js';
import { settings } from './src/settings.js';
import { ensureAdmin, loadUser } from './src/auth.js';
import { seed } from './src/seed.js';
import { startScheduler } from './src/market/sync.js';
import { fmtDate, fmtNum, stripHtml } from './src/util.js';
import publicRoutes from './src/routes/public.js';
import adminRoutes from './src/routes/admin.js';
import apiRoutes from './src/routes/api.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(compression());
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '7d' }));
app.use(cookieParser());
app.use(express.urlencoded({ extended: true, limit: '5mb' }));
app.use(express.json({ limit: '5mb' }));
app.use(loadUser);

// Locals shared by every template
app.use((req, res, next) => {
  const s = settings();
  res.locals.s = s;
  res.locals.path = req.path;
  // Main address of the site, used for canonical links and the sitemap
  res.locals.base = s.site_url || `${req.protocol}://${req.get('host')}`;
  res.locals.canonical = req.path;
  res.locals.fmtDate = fmtDate;
  res.locals.fmtNum = fmtNum;
  res.locals.stripHtml = stripHtml;
  res.locals.menu = String(s.menu || '').split('\n').map((l) => l.split('|').map((x) => x.trim())).filter((x) => x[0] && x[1]);
  if (!req.path.startsWith('/admin') && !req.path.startsWith('/api')) {
    const pages = all("SELECT title, slug, show_in_menu, show_in_footer FROM pages WHERE status = 'published' ORDER BY menu_order, id");
    res.locals.menu = [...res.locals.menu, ...pages.filter((p) => p.show_in_menu).map((p) => [p.title, '/' + p.slug])];
    res.locals.footerPages = pages.filter((p) => p.show_in_footer);
    res.locals.brokers = all('SELECT * FROM brokers WHERE enabled = 1 ORDER BY sort, id');
  }
  next();
});

app.use('/api', apiRoutes);
app.use('/admin', adminRoutes);
app.use('/', publicRoutes);

app.use((req, res) => res.status(404).render('public/404', { title: 'Page not found', noindex: true }));
app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).send('Something went wrong. Check the server logs.');
});

ensureAdmin();
seed();
startScheduler();

const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0', () => console.log(`IPO portal running on http://localhost:${port}  (admin: /admin)`));
