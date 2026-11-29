import { Router } from 'express';
import { all, get, run } from '../db.js';
import { todayIST, addDays, num, fmtDate, stripHtml } from '../util.js';
import { markDemand } from '../market/sync.js';
import { parseTable, parseLinks, lotTable, summary, faqs } from '../ipo-page.js';
import { REGISTRARS, REGISTRARS_CHECKED, findRegistrar, registrarForGuide } from '../registrars.js';

const r = Router();
r.use((req, res, next) => { res.locals.findRegistrar = findRegistrar; next(); });
const guideList = () => all("SELECT slug, title, meta_description, content, lang, updated_at FROM pages WHERE kind = 'guide' AND status = 'published' ORDER BY menu_order, id");
const isoDate = (d) => String(d || '').slice(0, 10);
const crumbs = (base, ...items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...items].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: base + p })),
});
const article = (res, { title, path, published, modified, lang = 'en' }) => ({
  '@context': 'https://schema.org', '@type': 'Article', headline: title, inLanguage: lang, mainEntityOfPage: res.locals.base + path,
  datePublished: isoDate(published), dateModified: isoDate(modified), author: { '@type': 'Organization', name: res.locals.s.site_name },
});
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
  const onlyType = type !== 'all' && status === 'all' && !year; const onlyStatus = status !== 'all' && type === 'all' && !year;
  if (onlyType && type === 'sme') res.locals.canonical = '/sme-ipo';
  else if (onlyStatus && status === 'upcoming') res.locals.canonical = '/upcoming-ipo';
  else {
    const q = new URLSearchParams(Object.entries({ status: status !== 'all' && status, type: type !== 'all' && type, year }).filter(([, v]) => v));
    res.locals.canonical = '/ipo' + (String(q) ? `?${q}` : '');
  }
  const label = (type === 'sme' ? 'SME ' : type === 'mainboard' ? 'Mainboard ' : '') + STATUS_TITLES[status] + (year ? ` ${year}` : '');
  res.render('public/ipo-list', { title: label, metaDescription: `${label}: see dates, price bands, lot sizes, issue sizes, GMP and status for IPOs in India.`, label, list, status, type, year, years });
});

r.get('/sme-ipo', (req, res) => res.render('public/ipo-list', {
  title: 'SME IPO List: Open, Upcoming and Listed SME IPOs', label: 'SME IPOs', status: 'all', type: 'sme', year: '', years: [],
  metaDescription: 'See open, upcoming and recent SME IPOs in India, with dates, price bands, lot sizes, GMP and status.',
  intro: 'See open, upcoming, closed and listed SME IPOs. Individual investors usually need to apply for at least two lots, so check the total cost first.',
  introLink: ['/sme-ipo-meaning', 'What is an SME IPO?'],
  list: ipoList("category = 'sme'", [], "CASE status WHEN 'open' THEN 0 WHEN 'upcoming' THEN 1 WHEN 'closed' THEN 2 ELSE 3 END, coalesce(open_date, listing_date) DESC"),
}));
r.get('/upcoming-ipo', (req, res) => res.render('public/ipo-list', {
  title: 'Upcoming IPO List: Dates, Price Bands and Lot Sizes', label: 'Upcoming IPOs', status: 'upcoming', type: 'all', year: '', years: [],
  metaDescription: 'See upcoming mainboard and SME IPOs in India, with opening and closing dates, price bands, lot sizes and GMP where available.',
  intro: 'See upcoming mainboard and SME IPOs, with the next to open first. Dates can change, so check the prospectus before you apply.',
  introLink: ['/ipo-calendar', 'See the IPO calendar'],
  list: ipoList("status = 'upcoming'", [], 'open_date IS NULL, open_date ASC'),
}));

r.get('/ipo-listing-today', (req, res) => {
  const today = todayIST();
  res.render('public/listing-today', {
    title: `IPO Listing Today (${fmtDate(today)}): Issue and Listing Prices`,
    metaDescription: 'See which IPOs list today, upcoming listing dates, and recent issue prices, listing prices and gains.',
    today, indices: quotes().indices,
    todayRows: ipoList('listing_date = ?', [today], 'name'),
    next: ipoList('listing_date > ?', [today], 'listing_date ASC LIMIT 15'),
    recent: ipoList("status = 'listed' AND listing_date < ?", [today], 'listing_date DESC LIMIT 20'),
  });
});

r.get('/ipo-registrars', (req, res) => res.render('public/registrars', {
  title: 'IPO Registrars in India: Official Websites and Allotment Links',
  metaDescription: 'Official websites and allotment links for KFintech, MUFG Intime, Bigshare, Cameo, Skyline and other IPO registrars in India.',
  registrars: REGISTRARS, checked: REGISTRARS_CHECKED, guideSlugs: new Set(guideList().map((g) => g.slug)),
  rows: ipoList("coalesce(registrar, '') != ''", [], 'coalesce(allotment_date, close_date) DESC LIMIT 30'),
  jsonLd: [crumbs(res.locals.base, ['IPO guides', '/guides'], ['IPO registrars', '/ipo-registrars'])],
}));

r.get('/ipo-alerts', (req, res, next) => {
  if (res.locals.s.alerts_enabled !== '1') return next();
  res.render('public/alerts-guide', {
    title: 'IPO GMP Alerts: How to Get Notifications',
    metaDescription: 'Find out how to see new IPO GMP updates on our site and get browser notifications where available.',
    jsonLd: [crumbs(res.locals.base, ['IPO guides', '/guides'], ['IPO alerts', '/ipo-alerts'])],
  });
});

r.get('/guides', (req, res) => res.render('public/guides', {
  title: 'IPO Guides: Allotment, SME IPOs, GMP and More',
  metaDescription: 'Simple IPO guides to allotment checks, registrars, SME IPO rules, offer documents, timing, GMP and common terms.',
  guides: guideList(),
}));

function gmpPage(req, res, sme) {
  const today = todayIST();
  const list = withGmpRange(ipoList(`${sme ? "category = 'sme' AND " : ''}(status IN ('open','upcoming','closed') OR (status = 'listed' AND listing_date >= ?))`, [addDays(today, -10)],
    "CASE status WHEN 'upcoming' THEN 0 WHEN 'open' THEN 1 WHEN 'closed' THEN 2 ELSE 3 END, open_date IS NULL, open_date ASC"));
  list.forEach((i) => { i.closing_today = i.status === 'open' && i.close_date === today; i.size_cr = crores(i.issue_size); });
  const stat = (f) => { const l = list.filter(f); return { n: l.length, cr: l.reduce((a, i) => a + (i.size_cr || 0), 0) }; };
  const stats = {
    total: stat((i) => i.status !== 'listed'), upcoming: stat((i) => i.status === 'upcoming'), open: stat((i) => i.status === 'open'),
    closingToday: stat((i) => i.closing_today), closed: stat((i) => i.status === 'closed'),
  };
  res.render('public/gmp', sme ? {
    title: 'SME IPO GMP Today: SME Grey Market Premium', list, stats, sme,
    metaDescription: 'See SME IPO GMP where available, with low and high figures, price, lot size, subscription, dates and update times. GMP is unofficial.',
  } : {
    title: 'Live IPO GMP Today — Grey Market Premium', list, stats, sme,
    metaDescription: 'See mainboard and SME IPO GMP where available, with low and high figures, price, dates and update times. GMP is unofficial.',
  });
}
r.get('/ipo-gmp', (req, res) => gmpPage(req, res, false));
r.get('/sme-ipo-gmp', (req, res) => gmpPage(req, res, true));

r.get('/ipo-subscription', (req, res) => {
  const list = ipoList("(status IN ('open','closed') OR (status = 'listed' AND listing_date >= ?))", [addDays(todayIST(), -15)], 'close_date DESC');
  res.render('public/subscription', { title: 'IPO Subscription Status (Live)', metaDescription: 'See IPO subscription figures for QIB, NII and retail investors, where available, along with the closing date for each IPO.', list });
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
  res.render('public/calendar', { title: 'IPO Calendar: Open, Close, Allotment and Listing Dates', metaDescription: 'See IPO opening, closing, allotment and listing dates in one calendar, for both mainboard and SME IPOs in India.', days, today: todayIST() });
});

r.get('/ipo-allotment-status', (req, res) => {
  const list = ipoList("status IN ('closed','listed') AND close_date >= ?", [addDays(todayIST(), -30)], 'close_date DESC');
  res.render('public/allotment', {
    title: 'IPO Allotment Status: KFintech, MUFG, Bigshare and More', list,
    metaDescription: 'Check IPO allotment on the official KFintech, MUFG Intime, Bigshare, NSE or BSE website. See recent allotment and listing dates.',
    big: REGISTRARS.filter((x) => ['kfin', 'mufg', 'bigshare'].includes(x.key)),
  });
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
    parseTable, links: parseLinks(ipo.sources), lots: lotTable(ipo), intro: summary(ipo), questions: faqs(ipo),
    gmpHistory: all('SELECT gmp, created_at FROM gmp_history WHERE ipo_id = ? AND gmp IS NOT NULL ORDER BY id DESC LIMIT 15', [ipo.id]),
    ratings: all('SELECT * FROM broker_ratings WHERE ipo_id = ? ORDER BY published_on IS NULL, published_on DESC, id DESC', [ipo.id]),
  });
});

r.get('/stocks', (req, res) => {
  markDemand();
  res.render('public/stocks', { title: 'Live Stock Market — NIFTY, SENSEX & Top Stocks', metaDescription: 'See prices and daily changes for NIFTY 50, SENSEX, NIFTY Bank, India VIX and popular Indian stocks. Prices may be delayed.', ...quotes() });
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
  res.render('public/blog-list', { title: tag ? `Posts tagged “${tag}”` : 'Blog — IPO News & Guides', metaDescription: tag ? `Articles about ${tag}.` : 'Read our latest articles about IPOs, allotments and the stock market in India.', posts, tag, page, pages: Math.ceil(total / per) });
});
r.get('/blog/:slug', (req, res, next) => {
  const post = get("SELECT p.*, u.name AS author FROM posts p LEFT JOIN users u ON u.id = p.author_id WHERE p.slug = ? AND p.status = 'published'", [req.params.slug]);
  if (!post) return next();
  run('UPDATE posts SET views = views + 1 WHERE id = ?', [post.id]);
  const recent = all("SELECT slug, title, published_at FROM posts WHERE status = 'published' AND id != ? ORDER BY published_at DESC LIMIT 5", [post.id]);
  res.render('public/post', { title: post.meta_title || post.title, metaDescription: post.meta_description || post.excerpt, post, recent,
    ogType: 'article', jsonLd: [article(res, { title: post.title, path: `/blog/${post.slug}`, published: post.published_at, modified: post.updated_at || post.published_at })],
  });
});

r.get('/search', (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 80);
  const like = `%${q}%`;
  const ipos = q ? ipoList('(name LIKE ? OR symbol LIKE ?)', [like, like], 'open_date DESC LIMIT 30') : [];
  const posts = q ? all("SELECT slug, title, excerpt FROM posts WHERE status = 'published' AND (title LIKE ? OR content LIKE ?) LIMIT 20", [like, like]) : [];
  res.render('public/search', { title: `Search: ${q}`, noindex: true, q, ipos, posts });
});

r.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nDisallow: /admin\nSitemap: ${res.locals.base}/sitemap.xml\n`);
});
r.get('/sitemap.xml', (req, res) => {
  const b = res.locals.base;
  const urls = ['/', '/ipo', '/ipo-gmp', '/ipo-subscription', '/ipo-calendar', '/ipo-allotment-status', '/sme-ipo', '/upcoming-ipo', '/sme-ipo-gmp', '/ipo-listing-today',
    '/ipo-registrars', '/guides', ...(res.locals.s.alerts_enabled === '1' ? ['/ipo-alerts'] : []), '/stocks', '/blog'].map((u) => [u, null]);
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
  if (page.kind === 'guide') {
    const reg = registrarForGuide(page.slug);
    return res.render('public/guide', {
      title: page.meta_title || page.title, metaDescription: page.meta_description, page, lang: page.lang, ogType: 'article',
      registrar: reg && { ...reg, short: reg.key === 'kfin' ? 'KFintech' : reg.name.split(' ')[0] },
      registrarIpos: reg ? ipoList("coalesce(registrar, '') != ''", [], 'coalesce(allotment_date, close_date) DESC').filter((i) => findRegistrar(i.registrar) === reg).slice(0, 10) : [],
      guides: guideList().filter((g) => g.slug !== page.slug && (g.lang || 'en') === (page.lang || 'en')).slice(0, 8),
      jsonLd: [
        crumbs(res.locals.base, ['IPO guides', '/guides'], [page.title, '/' + page.slug]),
        article(res, { title: page.title, path: '/' + page.slug, published: page.created_at, modified: page.updated_at, lang: page.lang || 'en' }),
      ],
    });
  }
  res.render('public/page', { title: page.meta_title || page.title, metaDescription: page.meta_description || stripHtml(page.content).slice(0, 155), page });
});

export default r;
