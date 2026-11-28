import { Router } from 'express';
import { all, get, run } from '../db.js';
import { todayIST, addDays, num } from '../util.js';
import { markDemand } from '../market/sync.js';

const r = Router();
const PUB = 'published = 1';
const IPO_COLS = '*';

export function enrich(i) {
  if (!i) return i;
  const price = i.price_max || i.price_min;
  i.est_listing = price != null && i.gmp != null ? price + i.gmp : null;
  i.est_gain = price && i.gmp != null ? (i.gmp / price) * 100 : null;
  i.listing_gain = price && i.listing_price ? ((i.listing_price - price) / price) * 100 : null;
  i.current_gain = price && i.current_price ? ((i.current_price - price) / price) * 100 : null;
  // SME issues need at least 2 lots per application
  i.min_invest = price && i.lot_size ? price * i.lot_size * (i.category === 'sme' ? 2 : 1) : null;
  i.price_label = i.price_min && i.price_max && i.price_min !== i.price_max ? `₹${i.price_min} to ₹${i.price_max}` : price ? `₹${price}` : '—';
  return i;
}
const ipoList = (where = '1=1', params = [], order = 'open_date DESC') =>
  all(`SELECT ${IPO_COLS} FROM ipos WHERE ${PUB} AND ${where} ORDER BY featured DESC, ${order}`, params).map(enrich);

const quotes = () => ({
  indices: all("SELECT * FROM quotes WHERE kind = 'index' ORDER BY CASE symbol WHEN 'NIFTY 50' THEN 0 WHEN 'SENSEX' THEN 1 WHEN 'NIFTY BANK' THEN 2 ELSE 3 END, symbol"),
  stocks: all("SELECT q.* FROM quotes q JOIN watchlist w ON w.symbol = q.symbol WHERE w.enabled = 1 AND q.kind = 'stock' ORDER BY w.sort, w.id"),
});

/** Attach GMP low/high (from history) to a list of IPOs */
function withGmpRange(list) {
  if (!list.length) return list;
  const rows = all(`SELECT ipo_id, MIN(gmp) lo, MAX(gmp) hi FROM gmp_history WHERE ipo_id IN (${list.map(() => '?').join(',')}) GROUP BY ipo_id`, list.map((i) => i.id));
  const m = Object.fromEntries(rows.map((r) => [r.ipo_id, r]));
  list.forEach((i) => { i.gmp_lo = m[i.id]?.lo ?? i.gmp; i.gmp_hi = m[i.id]?.hi ?? i.gmp; });
  return list;
}
const crores = (s) => (/cr/i.test(s || '') ? num(s) : null);

r.get('/', (req, res) => {
  markDemand();
  const board = ipoList("(status IN ('open','upcoming') OR (status = 'closed' AND (listing_date IS NULL OR listing_date >= ?)))", [todayIST()],
    "CASE status WHEN 'upcoming' THEN 0 WHEN 'open' THEN 1 ELSE 2 END, open_date IS NULL, open_date ASC");
  res.render('public/home', {
    title: res.locals.s.site_name + ' — ' + res.locals.s.tagline,
    board,
    listed: ipoList("status = 'listed'", [], 'listing_date DESC LIMIT 10'),
    closed: ipoList("status = 'closed'", [], 'close_date DESC LIMIT 8'),
    posts: all("SELECT id, slug, title, excerpt, cover_url, published_at FROM posts WHERE status = 'published' ORDER BY published_at DESC LIMIT 6"),
    ...quotes(),
  });
});

const STATUS_TITLES = { open: 'Open IPOs', upcoming: 'Upcoming IPOs', closed: 'Closed IPOs (Allotment / Listing awaited)', listed: 'Recently Listed IPOs', all: 'All IPOs' };
r.get('/ipo', (req, res) => {
  const status = STATUS_TITLES[req.query.status] ? req.query.status : 'all';
  const type = ['sme', 'mainboard'].includes(req.query.type) ? req.query.type : 'all';
  const year = /^\d{4}$/.test(req.query.year || '') ? req.query.year : '';
  const where = []; const p = [];
  if (status !== 'all') { where.push('status = ?'); p.push(status); }
  if (type !== 'all') { where.push('category = ?'); p.push(type); }
  if (year) { where.push("substr(coalesce(open_date, listing_date, ''), 1, 4) = ?"); p.push(year); }
  const list = ipoList(where.join(' AND ') || '1=1', p, "CASE status WHEN 'open' THEN 0 WHEN 'upcoming' THEN 1 WHEN 'closed' THEN 2 ELSE 3 END, coalesce(open_date, listing_date) DESC");
  const years = all("SELECT DISTINCT substr(open_date,1,4) y FROM ipos WHERE open_date IS NOT NULL ORDER BY y DESC").map((x) => x.y);
  const label = (type === 'sme' ? 'SME ' : type === 'mainboard' ? 'Mainboard ' : '') + STATUS_TITLES[status] + (year ? ` ${year}` : '');
  res.render('public/ipo-list', { title: label, label, list, status, type, year, years });
});

r.get('/ipo-gmp', (req, res) => {
  const today = todayIST();
  const list = withGmpRange(ipoList("(status IN ('open','upcoming','closed') OR (status = 'listed' AND listing_date >= ?))", [addDays(today, -10)],
    "CASE status WHEN 'upcoming' THEN 0 WHEN 'open' THEN 1 WHEN 'closed' THEN 2 ELSE 3 END, open_date IS NULL, open_date ASC"));
  list.forEach((i) => { i.closing_today = i.status === 'open' && i.close_date === today; i.size_cr = crores(i.issue_size); });
  const stat = (f) => { const l = list.filter(f); return { n: l.length, cr: l.reduce((a, i) => a + (i.size_cr || 0), 0) }; };
  const stats = {
    total: stat((i) => i.status !== 'listed'), upcoming: stat((i) => i.status === 'upcoming'), open: stat((i) => i.status === 'open'),
    closingToday: stat((i) => i.closing_today), closed: stat((i) => i.status === 'closed'),
  };
  res.render('public/gmp', { title: 'Live IPO GMP Today — Grey Market Premium', list, stats });
});

r.get('/ipo-subscription', (req, res) => {
  const list = ipoList("(status IN ('open','closed') OR (status = 'listed' AND listing_date >= ?))", [addDays(todayIST(), -15)], 'close_date DESC');
  res.render('public/subscription', { title: 'IPO Subscription Status (Live)', list });
});

r.get('/ipo-calendar', (req, res) => {
  const from = addDays(todayIST(), -7); const to = addDays(todayIST(), 30);
  const ipos = ipoList('1=1', [], 'open_date');
  const events = [];
  const add = (date, type, i) => { if (date && date >= from && date <= to) events.push({ date, type, ipo: i }); };
  ipos.forEach((i) => { add(i.open_date, 'Opens', i); add(i.close_date, 'Closes', i); add(i.allotment_date, 'Allotment', i); add(i.listing_date, 'Listing', i); });
  events.sort((a, b) => a.date.localeCompare(b.date));
  const days = {};
  events.forEach((e) => (days[e.date] ||= []).push(e));
  res.render('public/calendar', { title: 'IPO Calendar', days, today: todayIST() });
});

r.get('/ipo-allotment-status', (req, res) => {
  const list = ipoList("status IN ('closed','listed') AND close_date >= ?", [addDays(todayIST(), -30)], 'close_date DESC');
  res.render('public/allotment', { title: 'IPO Allotment Status', list });
});

// Lets visitors add the site to their Home Screen (iPhone needs this for notifications)
r.get('/manifest.webmanifest', (req, res) => {
  const { site_name: name, primary_color: color } = res.locals.s;
  res.type('application/manifest+json').send(JSON.stringify({
    name, short_name: name, id: '/', start_url: '/', scope: '/', display: 'standalone', background_color: '#faf5ea', theme_color: color,
    icons: [192, 512].map((n) => ({ src: `/icons/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })),
  }));
});
r.get('/ipo/:slug', (req, res, next) => {
  const ipo = enrich(get(`SELECT * FROM ipos WHERE slug = ? AND ${PUB}`, [req.params.slug]));
  if (!ipo) return next();
  const related = ipoList("id != ? AND status IN ('open','upcoming')", [ipo.id], 'open_date ASC LIMIT 6');
  res.render('public/ipo-detail', {
    title: ipo.meta_title || `${ipo.name} IPO: Date, Price, GMP, Subscription & Review`,
    metaDescription: ipo.meta_description || `${ipo.name} IPO opens ${ipo.open_date || 'soon'} with price band ${ipo.price_label}. Check GMP, lot size, subscription status, allotment and listing date.`,
    ipo, related,
    ratings: all('SELECT * FROM broker_ratings WHERE ipo_id = ? ORDER BY published_on IS NULL, published_on DESC, id DESC', [ipo.id]),
  });
});

r.get('/stocks', (req, res) => {
  markDemand();
  res.render('public/stocks', { title: 'Live Stock Market — NIFTY, SENSEX & Top Stocks', ...quotes() });
});
r.get('/stocks/:symbol', (req, res, next) => {
  markDemand();
  const symbol = req.params.symbol.toUpperCase();
  const q = get('SELECT * FROM quotes WHERE symbol = ?', [symbol]);
  if (!q && !get('SELECT id FROM watchlist WHERE symbol = ?', [symbol])) return next();
  res.render('public/stock-detail', { title: `${q?.name || symbol} Share Price Live`, symbol, q });
});

r.get('/blog', (req, res) => {
  const tag = String(req.query.tag || '').trim();
  const page = Math.max(1, parseInt(req.query.page) || 1); const per = 12;
  const where = tag ? "status = 'published' AND (',' || replace(tags, ', ', ',') || ',') LIKE ?" : "status = 'published'";
  const p = tag ? [`%,${tag},%`] : [];
  const total = get(`SELECT COUNT(*) c FROM posts WHERE ${where}`, p).c;
  const posts = all(`SELECT * FROM posts WHERE ${where} ORDER BY published_at DESC LIMIT ${per} OFFSET ${(page - 1) * per}`, p);
  res.render('public/blog-list', { title: tag ? `Posts tagged “${tag}”` : 'Blog — IPO News & Guides', posts, tag, page, pages: Math.ceil(total / per) });
});
r.get('/blog/:slug', (req, res, next) => {
  const post = get("SELECT p.*, u.name AS author FROM posts p LEFT JOIN users u ON u.id = p.author_id WHERE p.slug = ? AND p.status = 'published'", [req.params.slug]);
  if (!post) return next();
  run('UPDATE posts SET views = views + 1 WHERE id = ?', [post.id]);
  const recent = all("SELECT slug, title, published_at FROM posts WHERE status = 'published' AND id != ? ORDER BY published_at DESC LIMIT 5", [post.id]);
  res.render('public/post', { title: post.meta_title || post.title, metaDescription: post.meta_description || post.excerpt, post, recent });
});

r.get('/search', (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 80);
  const like = `%${q}%`;
  const ipos = q ? ipoList('(name LIKE ? OR symbol LIKE ?)', [like, like], 'open_date DESC LIMIT 30') : [];
  const posts = q ? all("SELECT slug, title, excerpt FROM posts WHERE status = 'published' AND (title LIKE ? OR content LIKE ?) LIMIT 20", [like, like]) : [];
  res.render('public/search', { title: `Search: ${q}`, q, ipos, posts });
});

r.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nDisallow: /admin\nSitemap: ${req.protocol}://${req.get('host')}/sitemap.xml\n`);
});
r.get('/sitemap.xml', (req, res) => {
  const b = `${req.protocol}://${req.get('host')}`;
  const urls = ['/', '/ipo', '/ipo-gmp', '/ipo-subscription', '/ipo-calendar', '/ipo-allotment-status', '/stocks', '/blog'].map((u) => [u, null]);
  all(`SELECT slug, updated_at FROM ipos WHERE ${PUB}`).forEach((i) => urls.push(['/ipo/' + i.slug, i.updated_at]));
  all("SELECT slug, updated_at FROM posts WHERE status = 'published'").forEach((p) => urls.push(['/blog/' + p.slug, p.updated_at]));
  all("SELECT slug, updated_at FROM pages WHERE status = 'published'").forEach((p) => urls.push(['/' + p.slug, p.updated_at]));
  const esc = (s) => s.replace(/&/g, '&amp;');
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(([u, d]) => `<url><loc>${esc(b + u)}</loc>${d ? `<lastmod>${String(d).slice(0, 10)}</lastmod>` : ''}</url>`).join('')}</urlset>`);
});

// CMS pages live at the root: /about-us, /privacy-policy ...
r.get('/:slug', (req, res, next) => {
  const page = get("SELECT * FROM pages WHERE slug = ? AND status = 'published'", [req.params.slug]);
  if (!page) return next();
  res.render('public/page', { title: page.meta_title || page.title, metaDescription: page.meta_description, page });
});

export default r;
