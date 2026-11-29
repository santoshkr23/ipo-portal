import { Router } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { all, get, run, insert, update } from '../db.js';
import { saveSettings, DEFAULTS } from '../settings.js';
import { login, logout, requireAuth, requireAdmin, hash, verify } from '../auth.js';
import { uniqueSlug, computeStatus, truthy, num } from '../util.js';
import { syncIpos, refreshQuotes } from '../market/sync.js';
import { fetchSource } from '../market/generic.js';
import * as nse from '../market/nse.js';
import * as yahoo from '../market/yahoo.js';
import { gmpChanged, telegram } from '../alerts.js';

const r = Router();
const UPLOAD_DIR = path.resolve('public/uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, f, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(3).toString('hex')}${path.extname(f.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '')}`),
  }),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, f, cb) => cb(null, /^(image\/(png|jpe?g|gif|webp|svg\+xml)|application\/pdf)$/.test(f.mimetype)),
});

const flash = (res, msg, type = 'ok') => res.cookie('flash', JSON.stringify({ msg, type }), { maxAge: 10e3, httpOnly: true, sameSite: 'lax' });
r.use((req, res, next) => {
  res.locals.flash = null;
  if (req.cookies.flash) { try { res.locals.flash = JSON.parse(req.cookies.flash); } catch { /* ignore */ } res.clearCookie('flash'); }
  res.locals.counts = null;
  next();
});

// ---------- Auth ----------
r.get('/login', (req, res) => (req.user ? res.redirect('/admin') : res.render('admin/login', { title: 'Sign in', error: null, next: req.query.next || '/admin' })));
const attempts = new Map();
r.post('/login', (req, res) => {
  const ip = req.ip; const a = attempts.get(ip) || { n: 0, t: Date.now() };
  if (Date.now() - a.t > 15 * 60e3) { a.n = 0; a.t = Date.now(); }
  if (a.n >= 10) return res.status(429).render('admin/login', { title: 'Sign in', error: 'Too many attempts. Try again in 15 minutes.', next: '/admin' });
  const u = login(res, req.body.email, req.body.password);
  if (!u) { a.n++; attempts.set(ip, a); return res.status(401).render('admin/login', { title: 'Sign in', error: 'Wrong email or password.', next: req.body.next || '/admin' }); }
  attempts.delete(ip);
  const next = String(req.body.next || '/admin');
  res.redirect(next.startsWith('/admin') ? next : '/admin');
});

r.use(requireAuth);
r.use((req, res, next) => {
  if (req.method !== 'POST') return next();
  if (req.is('multipart/form-data')) return next(); // checked after multer
  const t = req.body?._csrf || req.get('x-csrf-token');
  if (t !== req.csrf) return res.status(403).send('Invalid CSRF token. Reload the page and try again.');
  next();
});
r.use((req, res, next) => {
  res.locals.counts = {
    ipos: get('SELECT COUNT(*) c FROM ipos').c,
    open: get("SELECT COUNT(*) c FROM ipos WHERE status = 'open'").c,
    posts: get('SELECT COUNT(*) c FROM posts').c,
    pages: get('SELECT COUNT(*) c FROM pages').c,
  };
  next();
});
r.post('/logout', (req, res) => { logout(req, res); res.redirect('/admin/login'); });

// ---------- Dashboard ----------
r.get('/', (req, res) => {
  const by = Object.fromEntries(all('SELECT status, COUNT(*) c FROM ipos GROUP BY status').map((x) => [x.status, x.c]));
  res.render('admin/dashboard', {
    title: 'Dashboard', by,
    views: get('SELECT COALESCE(SUM(views),0) v FROM posts').v,
    topPosts: all('SELECT id, title, views FROM posts ORDER BY views DESC LIMIT 5'),
    openIpos: all("SELECT id, name, slug, close_date, gmp, sub_total FROM ipos WHERE status = 'open' ORDER BY close_date LIMIT 8"),
    logs: all('SELECT * FROM sync_logs ORDER BY id DESC LIMIT 8'),
    indices: all("SELECT * FROM quotes WHERE kind = 'index'"),
    noGmp: get("SELECT COUNT(*) c FROM ipos WHERE status IN ('open','upcoming') AND gmp IS NULL").c,
  });
});

// ---------- IPOs ----------
r.get('/ipos', (req, res) => {
  const tab = ['open', 'upcoming', 'closed', 'listed', 'drafts'].includes(req.query.tab) ? req.query.tab : 'all';
  const q = String(req.query.q || '').trim();
  const type = ['sme', 'mainboard'].includes(req.query.type) ? req.query.type : '';
  const where = []; const p = [];
  if (tab === 'drafts') where.push('published = 0'); else if (tab !== 'all') { where.push('status = ?'); p.push(tab); }
  if (q) { where.push('(name LIKE ? OR symbol LIKE ?)'); p.push(`%${q}%`, `%${q}%`); }
  if (type) { where.push('category = ?'); p.push(type); }
  const sort = { name: 'name', open: 'open_date', listing: 'listing_date', updated: 'updated_at' }[req.query.sort] || 'open_date';
  const dir = req.query.dir === 'asc' ? 'ASC' : 'DESC';
  const list = all(`SELECT * FROM ipos ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${sort} IS NULL, ${sort} ${dir}, id DESC LIMIT 500`, p);
  const tabCounts = Object.fromEntries(all('SELECT status, COUNT(*) c FROM ipos GROUP BY status').map((x) => [x.status, x.c]));
  tabCounts.drafts = get('SELECT COUNT(*) c FROM ipos WHERE published = 0').c;
  res.render('admin/ipos', { title: 'IPO listings', list, tab, q, type, sort: req.query.sort || 'open', dir, tabCounts });
});

const IPO_TEXT = ['name', 'symbol', 'sector', 'exchange', 'category', 'status_mode', 'status', 'issue_size', 'fresh_issue', 'ofs', 'issue_type', 'registrar', 'allotment_url', 'lead_managers', 'market_maker', 'logo_url', 'drhp_url', 'rhp_url', 'website', 'about', 'strengths', 'risks', 'financials', 'review', 'reservation', 'objects', 'fin_table', 'kpis', 'promoters', 'sources', 'meta_title', 'meta_description'];
const IPO_DATES = ['open_date', 'close_date', 'allotment_date', 'refund_date', 'demat_date', 'listing_date', 'facts_checked'];
const IPO_NUMS = ['price_min', 'price_max', 'lot_size', 'face_value', 'gmp', 'listing_price', 'current_price', 'sub_qib', 'sub_nii', 'sub_rii', 'sub_emp', 'sub_total', 'rating'];
function ipoFromBody(b, existing = {}) {
  const o = {};
  IPO_TEXT.forEach((k) => { o[k] = b[k] != null ? String(b[k]).trim() || null : null; });
  IPO_DATES.forEach((k) => { o[k] = /^\d{4}-\d{2}-\d{2}$/.test(b[k] || '') ? b[k] : null; });
  IPO_NUMS.forEach((k) => { o[k] = num(b[k]); });
  ['featured', 'published', 'locked'].forEach((k) => { o[k] = truthy(b[k]) ? 1 : 0; });
  if (o.gmp !== existing.gmp) o.gmp_updated = new Date().toISOString();
  if (['sub_qib', 'sub_nii', 'sub_rii', 'sub_total'].some((k) => o[k] !== existing[k])) o.sub_updated = new Date().toISOString();
  o.status = computeStatus({ ...o, status: o.status || 'upcoming' });
  o.updated_at = new Date().toISOString();
  return o;
}
r.get('/ipos/new', (req, res) => res.render('admin/ipo-form', { title: 'New IPO', ipo: { exchange: 'NSE, BSE', category: 'mainboard', status_mode: 'auto', published: 1, issue_type: 'Book Built Issue' } }));
r.get('/ipos/:id/edit', (req, res) => {
  const ipo = get('SELECT * FROM ipos WHERE id = ?', [req.params.id]);
  if (!ipo) return res.redirect('/admin/ipos');
  res.render('admin/ipo-form', { title: 'Edit IPO', ipo });
});
r.post('/ipos/save', (req, res) => {
  const id = parseInt(req.body.id) || 0;
  const existing = id ? get('SELECT * FROM ipos WHERE id = ?', [id]) : {};
  const o = ipoFromBody(req.body, existing);
  if (!o.name) { flash(res, 'Company name is required', 'error'); return res.redirect('back'); }
  o.slug = uniqueSlug('ipos', req.body.slug || `${o.name} ipo`, get, id);
  if (id) {
    update('ipos', id, o);
    if (o.gmp != null && o.gmp !== existing.gmp) run('INSERT INTO gmp_history (ipo_id, gmp) VALUES (?,?)', [id, o.gmp]);
    gmpChanged(id, existing.gmp, o.gmp);
    flash(res, 'IPO updated'); return res.redirect(`/admin/ipos/${id}/edit`);
  }
  const newId = insert('ipos', { ...o, source: 'manual' });
  if (o.gmp != null) run('INSERT INTO gmp_history (ipo_id, gmp) VALUES (?,?)', [newId, o.gmp]);
  gmpChanged(newId, null, o.gmp);
  flash(res, 'IPO created');
  res.redirect(`/admin/ipos/${newId}/edit`);
});
r.post('/ipos/:id/delete', (req, res) => { run('DELETE FROM ipos WHERE id = ?', [req.params.id]); flash(res, 'IPO deleted'); res.redirect('/admin/ipos'); });
r.post('/ipos/bulk', (req, res) => {
  const ids = [].concat(req.body.ids || []).map(Number).filter(Boolean);
  const actions = {
    delete: 'DELETE FROM ipos WHERE id = ?', publish: 'UPDATE ipos SET published = 1 WHERE id = ?', unpublish: 'UPDATE ipos SET published = 0 WHERE id = ?',
    feature: 'UPDATE ipos SET featured = 1 WHERE id = ?', unfeature: 'UPDATE ipos SET featured = 0 WHERE id = ?',
    lock: 'UPDATE ipos SET locked = 1 WHERE id = ?', unlock: 'UPDATE ipos SET locked = 0 WHERE id = ?',
  };
  const sql = actions[req.body.bulk_action];
  if (sql) ids.forEach((id) => run(sql, [id]));
  flash(res, `${ids.length} IPO(s) updated`);
  res.redirect(req.get('referer') || '/admin/ipos');
});
// Quick inline GMP / subscription update from the list
r.post('/ipos/:id/quick', (req, res) => {
  const before = get('SELECT gmp FROM ipos WHERE id = ?', [req.params.id]);
  if (!before) return res.status(404).json({ ok: false });
  const o = {};
  if ('gmp' in req.body) {
    o.gmp = num(req.body.gmp); o.gmp_updated = new Date().toISOString();
    if (o.gmp != null) run('INSERT INTO gmp_history (ipo_id, gmp) VALUES (?,?)', [req.params.id, o.gmp]);
  }
  if ('sub_total' in req.body) { o.sub_total = num(req.body.sub_total); o.sub_updated = new Date().toISOString(); }
  update('ipos', req.params.id, o);
  if ('gmp' in o) gmpChanged(req.params.id, before.gmp, o.gmp);
  res.json({ ok: true });
});
// Ratings published by brokers, each with a source link
const RATINGS = ['Subscribe', 'Subscribe for long term', 'Neutral', 'Avoid'];
r.get('/ipos/:id/ratings', (req, res) => {
  const ipo = get('SELECT * FROM ipos WHERE id = ?', [req.params.id]);
  if (!ipo) return res.redirect('/admin/ipos');
  res.render('admin/ratings', {
    title: 'Broker ratings', ipo, ratings: RATINGS,
    list: all('SELECT * FROM broker_ratings WHERE ipo_id = ? ORDER BY id DESC', [ipo.id]),
    edit: req.query.edit ? get('SELECT * FROM broker_ratings WHERE id = ? AND ipo_id = ?', [String(req.query.edit), ipo.id]) : null,
  });
});
r.post('/ipos/:id/ratings', (req, res) => {
  const ipo = get('SELECT id FROM ipos WHERE id = ?', [req.params.id]);
  if (!ipo) return res.redirect('/admin/ipos');
  const b = req.body; const back = `/admin/ipos/${ipo.id}/ratings`;
  const broker = String(b.broker || '').trim().slice(0, 80);
  const source = String(b.source_url || '').trim();
  if (!broker || !RATINGS.includes(b.rating) || !/^https?:\/\/\S+$/i.test(source) || source.length > 500) {
    flash(res, 'Enter the broker, rating and a source link starting with https://', 'error');
    return res.redirect(back);
  }
  const o = { ipo_id: ipo.id, broker, rating: b.rating, source_url: source, published_on: /^\d{4}-\d{2}-\d{2}$/.test(b.published_on || '') ? b.published_on : null };
  const id = parseInt(b.rating_id) || 0;
  if (!id) insert('broker_ratings', o);
  else if (get('SELECT id FROM broker_ratings WHERE id = ? AND ipo_id = ?', [id, ipo.id])) update('broker_ratings', id, o);
  flash(res, 'Rating saved');
  res.redirect(back);
});
r.post('/ipos/:id/ratings/:rid/delete', (req, res) => {
  run('DELETE FROM broker_ratings WHERE id = ? AND ipo_id = ?', [req.params.rid, req.params.id]);
  flash(res, 'Rating removed');
  res.redirect(`/admin/ipos/${parseInt(req.params.id) || ''}/ratings`);
});
r.post('/ipos/sync', async (req, res) => {
  const out = await syncIpos('manual');
  if (req.get('accept')?.includes('json')) return res.json(out);
  flash(res, out.message, out.ok ? 'ok' : 'error');
  res.redirect('/admin/ipos');
});

// ---------- GMP alerts ----------
r.get('/alerts', (req, res) => res.render('admin/alerts', {
  title: 'GMP alerts',
  subs: get('SELECT COUNT(*) c FROM push_subs').c,
  list: all('SELECT * FROM alerts ORDER BY id DESC LIMIT 50'),
}));
r.post('/alerts', requireAdmin, (req, res) => {
  const b = req.body;
  const text = (k) => String(b[k] || '').trim();
  for (const k of ['site_url', 'social_telegram']) {
    if (text(k) && !/^https?:\/\/\S+$/i.test(text(k))) { flash(res, 'Links must start with https://', 'error'); return res.redirect('/admin/alerts'); }
  }
  const token = text('telegram_token');
  if (token && !/^\d+:[A-Za-z0-9_-]+$/.test(token)) { flash(res, 'That does not look like a Telegram bot token', 'error'); return res.redirect('/admin/alerts'); }
  const delay = parseInt(b.alert_delay_seconds);
  const o = {
    alerts_enabled: truthy(b.alerts_enabled) ? '1' : '0', push_enabled: truthy(b.push_enabled) ? '1' : '0',
    telegram_enabled: truthy(b.telegram_enabled) ? '1' : '0',
    alert_delay_seconds: String(Number.isNaN(delay) ? 60 : Math.min(3600, Math.max(0, delay))),
    site_url: text('site_url').replace(/\/+$/, ''), telegram_chat: text('telegram_chat'), social_telegram: text('social_telegram'),
  };
  if (truthy(b.clear_token)) o.telegram_token = ''; else if (token) o.telegram_token = token;
  saveSettings(o);
  flash(res, 'Alert settings saved');
  res.redirect('/admin/alerts');
});
r.post('/alerts/telegram-test', requireAdmin, async (req, res) => {
  try { await telegram(`Test message from ${res.locals.s.site_name}: GMP alerts are connected.`); flash(res, 'Test sent. Check your Telegram channel.'); } catch (e) { flash(res, e.message, 'error'); }
  res.redirect('/admin/alerts');
});
r.post('/alerts/:id/delete', (req, res) => { run('DELETE FROM alerts WHERE id = ?', [req.params.id]); flash(res, 'Alert removed'); res.redirect('/admin/alerts'); });

// ---------- Stocks / watchlist ----------
r.get('/stocks', (req, res) => {
  res.render('admin/stocks', {
    title: 'Live stocks',
    list: all('SELECT w.*, q.price, q.change, q.pchange, q.source, q.updated_at FROM watchlist w LEFT JOIN quotes q ON q.symbol = w.symbol ORDER BY w.sort, w.id'),
    indices: all("SELECT * FROM quotes WHERE kind = 'index'"),
  });
});
r.post('/stocks/add', (req, res) => {
  const symbols = String(req.body.symbols || '').toUpperCase().split(/[\s,]+/).map((s) => s.replace(/[^A-Z0-9&\-_.^]/g, '')).filter(Boolean);
  const max = get('SELECT COALESCE(MAX(sort),0) m FROM watchlist').m;
  symbols.forEach((symbol, i) => run('INSERT OR IGNORE INTO watchlist (symbol, name, sort) VALUES (?,?,?)', [symbol, req.body.name || null, max + i + 1]));
  flash(res, `Added ${symbols.length} symbol(s). Click “Refresh prices” to load them.`);
  res.redirect('/admin/stocks');
});
r.post('/stocks/:id/toggle', (req, res) => { run('UPDATE watchlist SET enabled = 1 - enabled WHERE id = ?', [req.params.id]); res.redirect('/admin/stocks'); });
r.post('/stocks/:id/delete', (req, res) => {
  const w = get('SELECT symbol FROM watchlist WHERE id = ?', [req.params.id]);
  run('DELETE FROM watchlist WHERE id = ?', [req.params.id]);
  if (w) run("DELETE FROM quotes WHERE symbol = ? AND kind = 'stock'", [w.symbol]);
  res.redirect('/admin/stocks');
});
r.post('/stocks/order', (req, res) => {
  [].concat(req.body.order || []).forEach((id, i) => run('UPDATE watchlist SET sort = ? WHERE id = ?', [i, Number(id)]));
  res.json({ ok: true });
});
r.post('/stocks/refresh', async (req, res) => {
  const out = await refreshQuotes(true);
  flash(res, out.message + (out.errors?.length ? ` — ${out.errors.slice(0, 3).join('; ')}` : ''), out.errors?.length ? 'error' : 'ok');
  res.redirect('/admin/stocks');
});

// ---------- Brokers (promo strip + "Top brokers" sidebar) ----------
r.get('/brokers', (req, res) => res.render('admin/brokers', {
  title: 'Brokers & promotions',
  list: all('SELECT * FROM brokers ORDER BY sort, id'),
  edit: req.query.edit ? get('SELECT * FROM brokers WHERE id = ?', [req.query.edit]) : null,
}));
r.post('/brokers/save', (req, res) => {
  const b = req.body; const id = parseInt(b.id) || 0;
  if (!String(b.name || '').trim()) { flash(res, 'Name is required', 'error'); return res.redirect('/admin/brokers'); }
  const o = {
    name: b.name.trim(), logo_url: b.logo_url || null, plan: b.plan || null, rating: num(b.rating), url: b.url || null,
    strip_text: b.strip_text || null, button_text: b.button_text || null,
    button_color: ['green', 'blue', 'red', 'amber'].includes(b.button_color) ? b.button_color : 'green',
    in_strip: truthy(b.in_strip) ? 1 : 0, in_sidebar: truthy(b.in_sidebar) ? 1 : 0, enabled: truthy(b.enabled) ? 1 : 0,
    sort: parseInt(b.sort) || 0,
  };
  id ? update('brokers', id, o) : insert('brokers', o);
  flash(res, 'Broker saved');
  res.redirect('/admin/brokers');
});
r.post('/brokers/:id/delete', (req, res) => { run('DELETE FROM brokers WHERE id = ?', [req.params.id]); flash(res, 'Broker removed'); res.redirect('/admin/brokers'); });

// ---------- Blog posts ----------
r.get('/posts', (req, res) => {
  const tab = ['published', 'draft'].includes(req.query.tab) ? req.query.tab : 'all';
  const q = String(req.query.q || '').trim();
  const where = []; const p = [];
  if (tab !== 'all') { where.push('p.status = ?'); p.push(tab); }
  if (q) { where.push('p.title LIKE ?'); p.push(`%${q}%`); }
  const list = all(`SELECT p.id, p.title, p.slug, p.status, p.views, p.cover_url, p.excerpt, p.published_at, p.updated_at, u.name author FROM posts p LEFT JOIN users u ON u.id = p.author_id ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY p.updated_at DESC`, p);
  res.render('admin/posts', { title: 'Blog posts', list, tab, q });
});
r.get('/posts/new', (req, res) => res.render('admin/post-form', { title: 'New post', post: { status: 'draft' } }));
r.get('/posts/:id/edit', (req, res) => {
  const post = get('SELECT * FROM posts WHERE id = ?', [req.params.id]);
  post ? res.render('admin/post-form', { title: 'Edit post', post }) : res.redirect('/admin/posts');
});
r.post('/posts/save', (req, res) => {
  const id = parseInt(req.body.id) || 0;
  const b = req.body;
  const existing = id ? get('SELECT * FROM posts WHERE id = ?', [id]) : null;
  if (!String(b.title || '').trim()) { flash(res, 'Title is required', 'error'); return res.redirect('back'); }
  const status = b.status === 'published' ? 'published' : 'draft';
  const o = {
    title: b.title.trim(), excerpt: b.excerpt || null, content: b.content || '', cover_url: b.cover_url || null, tags: b.tags || null,
    status, meta_title: b.meta_title || null, meta_description: b.meta_description || null, updated_at: new Date().toISOString(),
    slug: uniqueSlug('posts', b.slug || b.title, get, id),
    published_at: status === 'published' ? (b.published_at ? new Date(b.published_at).toISOString() : existing?.published_at || new Date().toISOString()) : existing?.published_at || null,
  };
  if (id) update('posts', id, o); else o.author_id = req.user.id;
  const pid = id || insert('posts', o);
  flash(res, status === 'published' ? 'Post published' : 'Draft saved');
  res.redirect(`/admin/posts/${pid}/edit`);
});
r.post('/posts/:id/delete', (req, res) => { run('DELETE FROM posts WHERE id = ?', [req.params.id]); flash(res, 'Post deleted'); res.redirect('/admin/posts'); });

// ---------- Pages ----------
r.get('/pages', (req, res) => res.render('admin/pages', { title: 'Pages', list: all('SELECT * FROM pages ORDER BY menu_order, id') }));
r.get('/pages/new', (req, res) => res.render('admin/page-form', { title: 'New page', page: { status: 'published', show_in_footer: 1 } }));
r.get('/pages/:id/edit', (req, res) => {
  const page = get('SELECT * FROM pages WHERE id = ?', [req.params.id]);
  page ? res.render('admin/page-form', { title: 'Edit page', page }) : res.redirect('/admin/pages');
});
const RESERVED = ['ipo', 'ipo-gmp', 'ipo-subscription', 'ipo-calendar', 'ipo-allotment-status', 'ipo-registrars', 'ipo-listing-today', 'ipo-alerts', 'sme-ipo', 'sme-ipo-gmp', 'upcoming-ipo', 'guides', 'stocks', 'blog', 'search', 'admin', 'api', 'sitemap-xml', 'robots-txt', 'css', 'js', 'uploads'];
r.post('/pages/save', (req, res) => {
  const id = parseInt(req.body.id) || 0; const b = req.body;
  if (!String(b.title || '').trim()) { flash(res, 'Title is required', 'error'); return res.redirect('back'); }
  let slug = uniqueSlug('pages', b.slug || b.title, get, id);
  if (RESERVED.includes(slug)) slug = uniqueSlug('pages', slug + '-page', get, id);
  const o = {
    title: b.title.trim(), slug, content: b.content || '', status: b.status === 'draft' ? 'draft' : 'published',
    show_in_menu: truthy(b.show_in_menu) ? 1 : 0, show_in_footer: truthy(b.show_in_footer) ? 1 : 0, menu_order: parseInt(b.menu_order) || 0,
    meta_title: b.meta_title || null, meta_description: b.meta_description || null, updated_at: new Date().toISOString(),
  };
  const pid = id ? (update('pages', id, o), id) : insert('pages', o);
  flash(res, 'Page saved');
  res.redirect(`/admin/pages/${pid}/edit`);
});
r.post('/pages/:id/delete', (req, res) => { run('DELETE FROM pages WHERE id = ?', [req.params.id]); flash(res, 'Page deleted'); res.redirect('/admin/pages'); });

// ---------- Media ----------
r.get('/media', (req, res) => res.render('admin/media', { title: 'Media library', list: all('SELECT * FROM media ORDER BY id DESC') }));
r.post('/media/upload', upload.array('files', 20), (req, res) => {
  const files = req.files || [];
  if (req.body?._csrf !== req.csrf && req.get('x-csrf-token') !== req.csrf) {
    files.forEach((f) => fs.rmSync(f.path, { force: true }));
    return res.status(403).send('Invalid CSRF token');
  }
  const saved = files.map((f) => {
    const url = '/uploads/' + f.filename;
    insert('media', { filename: f.originalname, url, mime: f.mimetype, size: f.size });
    return url;
  });
  if (req.get('accept')?.includes('json')) return res.json({ urls: saved });
  flash(res, `Uploaded ${saved.length} file(s)`);
  res.redirect('/admin/media');
});
r.post('/media/:id/delete', (req, res) => {
  const m = get('SELECT * FROM media WHERE id = ?', [req.params.id]);
  if (m) { fs.rmSync(path.join(UPLOAD_DIR, path.basename(m.url)), { force: true }); run('DELETE FROM media WHERE id = ?', [m.id]); }
  res.redirect('/admin/media');
});

// ---------- API & data sources ----------
r.get('/api', (req, res) => {
  res.render('admin/api', {
    title: 'API & data sources',
    sources: all('SELECT * FROM api_sources ORDER BY id'),
    logs: all('SELECT * FROM sync_logs ORDER BY id DESC LIMIT 60'),
    edit: req.query.edit ? get('SELECT * FROM api_sources WHERE id = ?', [req.query.edit]) : null,
    host: `${req.protocol}://${req.get('host')}`,
    nseStatus: nse.status(),
  });
});
r.post('/api/settings', requireAdmin, (req, res) => {
  const b = req.body;
  saveSettings({
    nse_enabled: truthy(b.nse_enabled) ? '1' : '0', bse_enabled: truthy(b.bse_enabled) ? '1' : '0', yahoo_enabled: truthy(b.yahoo_enabled) ? '1' : '0',
    auto_publish_synced: truthy(b.auto_publish_synced) ? '1' : '0', public_api_enabled: truthy(b.public_api_enabled) ? '1' : '0',
    nse_base: b.nse_base || DEFAULTS.nse_base, bse_sensex_url: b.bse_sensex_url || '',
    ipo_sync_minutes: String(Math.max(5, parseInt(b.ipo_sync_minutes) || 30)),
    quote_refresh_seconds: String(Math.max(10, parseInt(b.quote_refresh_seconds) || 30)),
    past_ipo_days: String(Math.max(0, parseInt(b.past_ipo_days) || 120)),
  });
  flash(res, 'API settings saved');
  res.redirect('/admin/api');
});
r.post('/api/key', requireAdmin, (req, res) => {
  saveSettings({ public_api_key: req.body.clear ? '' : crypto.randomBytes(20).toString('hex') });
  flash(res, req.body.clear ? 'API key removed — the public API is open' : 'New API key generated');
  res.redirect('/admin/api');
});
r.post('/api/sources/save', requireAdmin, (req, res) => {
  const b = req.body; const id = parseInt(b.id) || 0;
  for (const k of ['headers', 'mapping']) {
    if (b[k]?.trim()) { try { JSON.parse(b[k]); } catch { flash(res, `${k} must be valid JSON`, 'error'); return res.redirect('/admin/api' + (id ? `?edit=${id}` : '')); } }
  }
  if (!/^https?:\/\//.test(b.url || '')) { flash(res, 'URL must start with http:// or https://', 'error'); return res.redirect('/admin/api'); }
  const o = { name: b.name || 'Custom source', url: b.url, headers: b.headers || null, mapping: b.mapping || null, default_category: b.default_category === 'sme' ? 'sme' : 'mainboard', exchange: b.exchange || 'BSE', enabled: truthy(b.enabled) ? 1 : 0 };
  id ? update('api_sources', id, o) : insert('api_sources', o);
  flash(res, 'Data source saved');
  res.redirect('/admin/api');
});
r.post('/api/sources/:id/delete', requireAdmin, (req, res) => { run('DELETE FROM api_sources WHERE id = ?', [req.params.id]); res.redirect('/admin/api'); });
r.post('/api/test', async (req, res) => {
  const what = req.body.what;
  const t = Date.now();
  if (String(what).startsWith('nse')) nse.resetBreaker();
  try {
    let sample;
    if (what === 'nse-ipo') { const d = await nse.fetchIpos(); sample = { records: d.items.length, errors: d.errors, first: d.items.slice(0, 3) }; }
    else if (what === 'nse-quote') sample = await nse.fetchQuote(req.body.symbol || 'RELIANCE');
    else if (what === 'nse-indices') sample = await nse.fetchIndices();
    else if (what === 'yahoo') sample = await yahoo.fetchQuote(req.body.symbol || 'RELIANCE');
    else if (what === 'source') {
      const src = get('SELECT * FROM api_sources WHERE id = ?', [req.body.id]);
      const d = await fetchSource(src);
      sample = { raw_rows: d.rows.length, raw_first: d.rows[0], mapped: d.items.slice(0, 3) };
    } else throw new Error('Unknown test');
    res.json({ ok: true, ms: Date.now() - t, sample });
  } catch (e) {
    res.json({ ok: false, ms: Date.now() - t, error: e.message });
  }
});
r.post('/api/logs/clear', requireAdmin, (req, res) => { run('DELETE FROM sync_logs'); res.redirect('/admin/api'); });

// ---------- Settings ----------
r.get('/settings', requireAdmin, (req, res) => res.render('admin/settings', { title: 'Settings', tab: req.query.tab || 'general' }));
r.post('/settings', requireAdmin, (req, res) => {
  const allowed = ['site_name', 'tagline', 'logo_url', 'favicon_url', 'primary_color', 'meta_description', 'contact_email', 'footer_text', 'disclaimer_text', 'social_twitter', 'social_telegram', 'social_youtube', 'social_instagram', 'menu', 'head_code', 'ad_code'];
  const o = {};
  allowed.forEach((k) => { if (k in req.body) o[k] = req.body[k]; });
  if ('home_show_blog_present' in req.body) o.home_show_blog = truthy(req.body.home_show_blog) ? '1' : '0';
  saveSettings(o);
  flash(res, 'Settings saved');
  res.redirect('/admin/settings?tab=' + encodeURIComponent(req.body.tab || 'general'));
});

// ---------- Users ----------
r.get('/users', requireAdmin, (req, res) => res.render('admin/users', { title: 'Users', list: all('SELECT id, name, email, role, created_at FROM users ORDER BY id') }));
r.post('/users/add', requireAdmin, (req, res) => {
  const { name, email, password, role } = req.body;
  if (!email || !password || password.length < 8) { flash(res, 'Email and a password of at least 8 characters are required', 'error'); return res.redirect('/admin/users'); }
  try {
    insert('users', { name: name || email, email: email.trim().toLowerCase(), password_hash: hash(password), role: role === 'admin' ? 'admin' : 'editor' });
    flash(res, 'User added');
  } catch { flash(res, 'That email already exists', 'error'); }
  res.redirect('/admin/users');
});
r.post('/users/:id/delete', requireAdmin, (req, res) => {
  if (Number(req.params.id) === req.user.id) { flash(res, "You can't delete yourself", 'error'); return res.redirect('/admin/users'); }
  run('DELETE FROM users WHERE id = ?', [req.params.id]);
  res.redirect('/admin/users');
});

// ---------- Profile ----------
r.get('/profile', (req, res) => res.render('admin/profile', { title: 'Your profile' }));
r.post('/profile', (req, res) => {
  const u = get('SELECT * FROM users WHERE id = ?', [req.user.id]);
  const { name, current, password } = req.body;
  if (name) update('users', u.id, { name });
  if (password) {
    if (!verify(current || '', u.password_hash)) { flash(res, 'Current password is wrong', 'error'); return res.redirect('/admin/profile'); }
    if (password.length < 8) { flash(res, 'New password must be at least 8 characters', 'error'); return res.redirect('/admin/profile'); }
    update('users', u.id, { password_hash: hash(password) });
    run('DELETE FROM sessions WHERE user_id = ? AND token != ?', [u.id, req.cookies.sid]);
  }
  flash(res, 'Profile updated');
  res.redirect('/admin/profile');
});

// Global search box in the top bar
r.get('/search', (req, res) => {
  const q = `%${String(req.query.q || '').trim()}%`;
  res.render('admin/search', {
    title: 'Search', q: req.query.q || '',
    ipos: all('SELECT id, name, status FROM ipos WHERE name LIKE ? OR symbol LIKE ? LIMIT 20', [q, q]),
    posts: all('SELECT id, title, status FROM posts WHERE title LIKE ? LIMIT 20', [q]),
    pages: all('SELECT id, title, status FROM pages WHERE title LIKE ? LIMIT 20', [q]),
  });
});

export default r;
