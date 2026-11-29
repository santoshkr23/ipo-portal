import { all, get, insert, run, update } from './db.js';
import { setting, saveSettings } from './settings.js';
import { computeStatus, nameKey, stripHtml, uniqueSlug } from './util.js';
import { GUIDES, GUIDES_VERSION } from './guides.js';
import { STARTER_IPOS, STARTER_VERSION } from './starter-ipos.js';
import { IPO_DETAILS, DETAILS_VERSION } from './ipo-details.js';

const PAGES = [
  ['About Us', 'about-us', '<p>We track every mainboard and SME IPO in India — dates, price bands, GMP, subscription and allotment — and publish live NSE/BSE market prices.</p>'],
  ['Contact Us', 'contact-us', '<p>Write to us for corrections, feedback or advertising. Update this page from <strong>Admin &gt; Pages</strong>.</p>'],
  ['Privacy Policy', 'privacy-policy', '<p>We do not sell personal data. Edit this page with your own privacy policy from the admin panel.</p>'],
  ['Disclaimer', 'disclaimer', '<p>All information is for educational purposes only and is not a recommendation to buy or sell securities. GMP figures are unofficial. Data from NSE/BSE may be delayed.</p>'],
];

const WATCH = [
  ['RELIANCE', 'Reliance Industries'], ['TCS', 'Tata Consultancy Services'], ['HDFCBANK', 'HDFC Bank'],
  ['ICICIBANK', 'ICICI Bank'], ['INFY', 'Infosys'], ['SBIN', 'State Bank of India'], ['BHARTIARTL', 'Bharti Airtel'],
  ['ITC', 'ITC'], ['LT', 'Larsen & Toubro'], ['HINDUNILVR', 'Hindustan Unilever'], ['TMPV', 'Tata Motors Passenger Vehicles'], ['ETERNAL', 'Eternal (Zomato)'],
];

/** Adds the starter IPOs once. Never changes existing IPOs or brings back deleted ones. */
function seedIpos() {
  if (setting('starter_ipos') === STARTER_VERSION) return;
  const have = new Set(all('SELECT name FROM ipos').map((i) => nameKey(i.name)));
  for (const ipo of STARTER_IPOS) {
    if (have.has(nameKey(ipo.name))) continue;
    insert('ipos', { ...ipo, slug: uniqueSlug('ipos', `${ipo.name} ipo`, get), status: computeStatus(ipo), source: 'starter', published: 1 });
  }
  // These NSE symbols changed, so the old ones no longer return prices
  for (const [from, to, name] of [['ZOMATO', 'ETERNAL', 'Eternal (Zomato)'], ['TATAMOTORS', 'TMPV', 'Tata Motors Passenger Vehicles']]) {
    if (!get('SELECT id FROM watchlist WHERE symbol = ?', [to])) run('UPDATE watchlist SET symbol = ?, name = ? WHERE symbol = ?', [to, name, from]);
  }
  saveSettings({ starter_ipos: STARTER_VERSION });
}

/**
 * Adds details to the starter IPOs once. Only fills empty fields, and only corrects a value if it is still
 * the one this app added. Locked IPOs and text edited in the admin panel are left alone.
 */
function seedDetails() {
  if (setting('starter_details') === DETAILS_VERSION) return;
  const ipos = all('SELECT * FROM ipos');
  for (const d of IPO_DETAILS) {
    const ipo = ipos.find((i) => nameKey(i.name) === nameKey(d.name));
    if (!ipo || ipo.locked) continue;
    const o = {};
    for (const [k, v] of Object.entries(d.fill)) {
      if (ipo[k] === null || ipo[k] === '') o[k] = v;
    }
    if (d.oldAbout && stripHtml(ipo.about || '') === d.oldAbout) o.about = d.fill.about;
    for (const [k, [from, to]] of Object.entries(d.replace || {})) {
      if (ipo.source === 'starter' && ipo[k] === from) o[k] = to;
    }
    if (!Object.keys(o).some((k) => k !== 'facts_checked')) continue;
    update('ipos', ipo.id, { ...o, status: computeStatus({ ...ipo, ...o }), updated_at: new Date().toISOString() });
  }
  saveSettings({ starter_details: DETAILS_VERSION });
}

/** Adds the starter guides once. Never changes existing pages or brings back deleted ones. */
function seedGuides() {
  if (setting('starter_guides') === GUIDES_VERSION) return;
  const now = new Date().toISOString();
  for (const g of GUIDES) {
    if (get('SELECT id FROM pages WHERE slug = ?', [g.slug])) continue;
    // The visual editor turns line breaks between blocks into empty paragraphs
    const content = g.content.split('>\n<').join('><').trim();
    insert('pages', { status: 'published', lang: 'en', ...g, content, kind: 'guide', show_in_menu: 0, show_in_footer: 0, menu_order: 100, created_at: now, updated_at: now });
  }
  saveSettings({ starter_guides: GUIDES_VERSION });
}

export function seed() {
  seedIpos();
  seedDetails();
  if (!get('SELECT id FROM pages LIMIT 1')) {
    PAGES.forEach(([title, slug, content], i) => insert('pages', { title, slug, content, menu_order: i, show_in_footer: 1 }));
  }
  seedGuides(); // after the basic pages, which are only added to an empty table
  if (!get('SELECT id FROM watchlist LIMIT 1')) {
    WATCH.forEach(([symbol, name], i) => insert('watchlist', { symbol, name, sort: i }));
  }
  if (!get('SELECT id FROM posts LIMIT 1')) {
    insert('posts', {
      title: 'How to check IPO allotment status', slug: 'how-to-check-ipo-allotment-status', status: 'published',
      tags: 'IPO, Allotment, Guide', published_at: new Date().toISOString(),
      excerpt: 'A step-by-step guide to checking your IPO allotment on the registrar, NSE and BSE websites.',
      content: '<h2>1. Registrar website</h2><p>Open the registrar of the IPO (for example KFin Technologies or MUFG Intime), choose the company and enter your PAN, application number or DP ID.</p><h2>2. BSE / NSE</h2><p>Both exchanges offer an allotment status page. Select the issue, enter your PAN and submit.</p><h2>3. Your bank or UPI app</h2><p>If shares are allotted, the blocked amount is debited; otherwise the mandate is released.</p><p><em>Edit or delete this sample post from Admin &gt; Blog posts.</em></p>',
    });
  }
}
