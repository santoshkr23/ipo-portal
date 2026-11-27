import { Router } from 'express';
import { all, get } from '../db.js';
import { setting } from '../settings.js';
import { markDemand } from '../market/sync.js';
import { intraday } from '../market/yahoo.js';
import { enrich } from './public.js';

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
