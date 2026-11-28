import { Router } from 'express';
import { all, get } from '../db.js';
import { setting } from '../settings.js';
import { markDemand } from '../market/sync.js';
import { intraday } from '../market/yahoo.js';
import { enrich } from './public.js';
import * as alerts from '../alerts.js';

const r = Router();

// Live data for the website's own pages
r.get('/market', (req, res) => {
  markDemand();
  res.set('Cache-Control', 'no-store');
  res.json({
    updated: setting('last_quote_sync'),
    indices: all("SELECT * FROM quotes WHERE kind = 'index'"),
    stocks: all("SELECT q.* FROM quotes q JOIN watchlist w ON w.symbol = q.symbol WHERE w.enabled = 1 ORDER BY w.sort, w.id"),
  });
});

// GMP alerts: bell list and browser notification sign-up
r.get('/alerts', (req, res) => {
  const push = setting('alerts_enabled') === '1' && setting('push_enabled') === '1';
  res.set('Cache-Control', 'no-store');
  res.json({ alerts: alerts.recentAlerts(), push, key: push ? alerts.pushKey() : '' });
});
const hits = new Map();
function limit(req, res, next) {
  if (hits.size > 5000) hits.clear();
  const h = hits.get(req.ip);
  if (!h || Date.now() - h.t > 3600e3) { hits.set(req.ip, { n: 1, t: Date.now() }); return next(); }
  if (++h.n > 60) return res.status(429).json({ error: 'Too many requests. Please try again later.' });
  next();
}
r.post('/alerts/subscribe', limit, (req, res) => {
  if (setting('alerts_enabled') !== '1' || setting('push_enabled') !== '1') return res.status(404).json({ error: 'Notifications are turned off.' });
  const sub = req.body?.subscription;
  if (!alerts.validSubscription(sub)) return res.status(400).json({ error: 'This browser is not supported for notifications.' });
  const out = alerts.subscribe(sub);
  if (!out.ok) return res.status(503).json({ error: 'Notifications are full right now. Please try again later.' });
  if (out.isNew) {
    alerts.pushOne({ endpoint: sub.endpoint, ...sub.keys }, { title: 'GMP alerts are on', body: 'You will get a notification when an IPO GMP changes.', url: '/ipo-gmp' }).catch(() => {});
  }
  res.json({ ok: true });
});
r.post('/alerts/unsubscribe', limit, (req, res) => {
  alerts.unsubscribe(String(req.body?.endpoint || ''));
  res.json({ ok: true });
});

const chartCache = new Map();
r.get('/chart/:symbol', async (req, res) => {
  const symbol = req.params.symbol.toUpperCase().slice(0, 30);
  const range = ['1d', '5d', '1mo', '6mo', '1y'].includes(req.query.range) ? req.query.range : '1d';
  const key = symbol + range;
  const hit = chartCache.get(key);
  if (hit && Date.now() - hit.t < 60e3) return res.json(hit.d);
  try {
    const d = await intraday(symbol, range);
    chartCache.set(key, { t: Date.now(), d });
    if (chartCache.size > 300) chartCache.delete(chartCache.keys().next().value);
    res.json(d);
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

// Public REST API v1 (enable/disable and API key from Admin > API)
const v1 = Router();
v1.use((req, res, next) => {
  if (setting('public_api_enabled') !== '1') return res.status(404).json({ error: 'API disabled' });
  const key = setting('public_api_key');
  if (key && req.get('x-api-key') !== key && req.query.api_key !== key) return res.status(401).json({ error: 'Invalid API key' });
  res.set('Access-Control-Allow-Origin', '*');
  next();
});
v1.get('/ipos', (req, res) => {
  const where = ['published = 1']; const p = [];
  if (req.query.status) { where.push('status = ?'); p.push(String(req.query.status)); }
  if (req.query.category) { where.push('category = ?'); p.push(String(req.query.category)); }
  const limit = Math.min(200, parseInt(req.query.limit) || 50);
  res.json(all(`SELECT * FROM ipos WHERE ${where.join(' AND ')} ORDER BY open_date DESC LIMIT ${limit}`, p).map(enrich));
});
v1.get('/ipos/:slug', (req, res) => {
  const i = get('SELECT * FROM ipos WHERE slug = ? AND published = 1', [req.params.slug]);
  i ? res.json(enrich(i)) : res.status(404).json({ error: 'Not found' });
});
v1.get('/quotes', (req, res) => res.json(all('SELECT * FROM quotes ORDER BY kind, symbol')));
v1.get('/posts', (req, res) => res.json(all("SELECT id, slug, title, excerpt, tags, cover_url, published_at FROM posts WHERE status = 'published' ORDER BY published_at DESC LIMIT 50")));
r.use('/v1', v1);

export default r;
