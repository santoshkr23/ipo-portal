import { all, get, run, insert, update, log } from '../db.js';
import { setting, saveSettings } from '../settings.js';
import { uniqueSlug, nameKey, todayIST, addDays, computeStatus, isMarketHours } from '../util.js';
import * as nse from './nse.js';
import * as yahoo from './yahoo.js';
import { fetchSource } from './generic.js';
import { getJson } from './http.js';

const on = (k) => setting(k) === '1';
let ipoRunning = false;
let quoteRunning = false;
let lastDemand = 0;
export const markDemand = () => { lastDemand = Date.now(); };

/** Insert or update one IPO coming from an external source */
function upsertIpo(item, source) {
  if (!item.name) return 'skip';
  const existing = (item.symbol && get('SELECT * FROM ipos WHERE symbol = ?', [item.symbol]))
    || all('SELECT * FROM ipos').find((i) => nameKey(i.name) === nameKey(item.name));
  const fields = {};
  for (const [k, v] of Object.entries(item)) if (!k.startsWith('_') && v !== null && v !== undefined && v !== '') fields[k] = v;
  if (fields.sub_total != null) fields.sub_updated = new Date().toISOString();
  if (existing) {
    if (existing.locked) {
      // Locked by admin: only refresh live subscription numbers
      if (fields.sub_total != null) update('ipos', existing.id, { sub_total: fields.sub_total, sub_updated: fields.sub_updated });
      return 'locked';
    }
    delete fields.name; // keep admin's display name
    if (existing.exchange && fields.exchange) {
      // Add a new exchange, but never drop one we already know about
      if (existing.exchange.includes(fields.exchange)) delete fields.exchange;
      else fields.exchange = `${existing.exchange}, ${fields.exchange}`;
    }
    const merged = { ...existing, ...fields };
    fields.status = computeStatus(merged);
    fields.updated_at = new Date().toISOString();
    update('ipos', existing.id, fields);
    return 'updated';
  }
  // Ignore very old past issues when importing for the first time
  const cutoff = addDays(todayIST(), -Number(setting('past_ipo_days') || 120));
  const ref = fields.listing_date || fields.close_date;
  if (ref && ref < cutoff) return 'skip';
  insert('ipos', {
    ...fields, source, published: on('auto_publish_synced') ? 1 : 0,
    slug: uniqueSlug('ipos', `${item.name} ipo`, get), status: computeStatus(fields),
  });
  return 'created';
}

export async function syncIpos(trigger = 'auto') {
  if (ipoRunning) return { ok: false, message: 'A sync is already running' };
  ipoRunning = true;
  if (trigger === 'manual') nse.resetBreaker();
  const summary = { created: 0, updated: 0, locked: 0, skip: 0 };
  const messages = [];
  try {
    if (on('nse_enabled')) {
      try {
        const { items, errors } = await nse.fetchIpos();
        items.forEach((i) => summary[upsertIpo(i, 'nse')]++);
        log('NSE', 'ipo-sync', errors.length ? 'partial' : 'ok', `${items.length} records (${trigger})${errors.length ? ' — ' + errors.join('; ') : ''}`);
        messages.push(`NSE: ${items.length} records`);
      } catch (e) {
        log('NSE', 'ipo-sync', 'error', e.message);
        messages.push(`NSE failed: ${e.message}`);
      }
    }
    for (const src of all('SELECT * FROM api_sources WHERE enabled = 1')) {
      if (src.exchange === 'BSE' && !on('bse_enabled')) continue;
      try {
        const { items } = await fetchSource(src);
        items.forEach((i) => summary[upsertIpo(i, src.name)]++);
        run('UPDATE api_sources SET last_status = ?, last_run = ? WHERE id = ?', [`ok: ${items.length} records`, new Date().toISOString(), src.id]);
        log(src.name, 'ipo-sync', 'ok', `${items.length} records (${trigger})`);
        messages.push(`${src.name}: ${items.length} records`);
      } catch (e) {
        run('UPDATE api_sources SET last_status = ?, last_run = ? WHERE id = ?', [`error: ${e.message}`, new Date().toISOString(), src.id]);
        log(src.name, 'ipo-sync', 'error', e.message);
        messages.push(`${src.name} failed: ${e.message}`);
      }
    }
    refreshStatuses();
    saveSettings({ last_ipo_sync: new Date().toISOString() });
    return { ok: true, summary, message: `${messages.join(' · ') || 'No sources enabled'} — created ${summary.created}, updated ${summary.updated}` };
  } finally {
    ipoRunning = false;
  }
}

/** Recompute auto statuses (dates move every day) */
export function refreshStatuses() {
  const today = todayIST();
  for (const i of all("SELECT * FROM ipos WHERE status_mode = 'auto'")) {
    const s = computeStatus(i, today);
    if (s !== i.status) run('UPDATE ipos SET status = ? WHERE id = ?', [s, i.id]);
  }
}

function saveQuote(q, kind) {
  run(`INSERT INTO quotes (symbol, kind, name, price, change, pchange, open, high, low, prev_close, source, updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
       ON CONFLICT(symbol) DO UPDATE SET kind=excluded.kind, name=excluded.name, price=excluded.price, change=excluded.change,
       pchange=excluded.pchange, open=excluded.open, high=excluded.high, low=excluded.low, prev_close=excluded.prev_close,
       source=excluded.source, updated_at=excluded.updated_at`,
  [q.symbol, kind, q.name, q.price, q.change, q.pchange, q.open, q.high, q.low, q.prev_close, q.source, new Date().toISOString()]);
}

async function quoteFor(symbol) {
  if (on('nse_enabled')) {
    try { return await nse.fetchQuote(symbol); } catch { /* fall through */ }
  }
  if (on('yahoo_enabled')) return yahoo.fetchQuote(symbol);
  throw new Error('No quote source enabled');
}

async function sensex() {
  if (on('bse_enabled') && setting('bse_sensex_url')) {
    try {
      const d = await getJson(setting('bse_sensex_url'), { Referer: 'https://www.bseindia.com/', Origin: 'https://www.bseindia.com' });
      const row = (Array.isArray(d) ? d : d?.Table || d?.data || [d]).find((x) => x && /sensex/i.test(x.indxnm || x.I_name || x.IndexName || 'SENSEX'));
      const price = Number(row?.ltp ?? row?.CurrValue ?? row?.Curvalue);
      if (price) {
        const change = Number(row.chg ?? row.Chg ?? 0);
        return { symbol: 'SENSEX', name: 'S&P BSE SENSEX', price, change, pchange: Number(row.perchg ?? row.PerChg ?? 0), open: null, high: null, low: null, prev_close: price - change, source: 'BSE' };
      }
    } catch { /* fall through */ }
  }
  if (on('yahoo_enabled')) return { ...(await yahoo.fetchQuote('SENSEX')), name: 'S&P BSE SENSEX' };
  throw new Error('No SENSEX source');
}

export async function refreshQuotes(force = false) {
  if (quoteRunning) return { ok: false, message: 'Refresh already running' };
  quoteRunning = true;
  let ok = 0; const errors = [];
  try {
    // Indices
    let indices = [];
    if (on('nse_enabled')) {
      try { indices = await nse.fetchIndices(); } catch (e) { errors.push('NSE indices: ' + e.message); }
    }
    if (!indices.length && on('yahoo_enabled')) {
      for (const s of ['NIFTY 50', 'NIFTY BANK', 'INDIA VIX']) {
        try { indices.push({ ...(await yahoo.fetchQuote(s)), symbol: s, name: s }); } catch (e) { errors.push(`${s}: ${e.message}`); }
      }
    }
    try { indices.push(await sensex()); } catch (e) { errors.push('SENSEX: ' + e.message); }
    indices.forEach((q) => { saveQuote(q, 'index'); ok++; });

    // Watchlist stocks (small batches so we stay polite to the data sources)
    const list = all('SELECT symbol FROM watchlist WHERE enabled = 1 ORDER BY sort, id');
    for (let i = 0; i < list.length; i += 4) {
      await Promise.all(list.slice(i, i + 4).map(async ({ symbol }) => {
        try { saveQuote(await quoteFor(symbol), 'stock'); ok++; } catch (e) { errors.push(`${symbol}: ${e.message}`); }
      }));
    }
    saveSettings({ last_quote_sync: new Date().toISOString() });
    if (errors.length && force) log('Quotes', 'refresh', ok ? 'partial' : 'error', errors.slice(0, 8).join('; '));
    return { ok: true, message: `Updated ${ok} quotes${errors.length ? `, ${errors.length} failed` : ''}`, errors };
  } finally {
    quoteRunning = false;
  }
}

export function startScheduler() {
  refreshStatuses();
  const hasIpos = get('SELECT COUNT(*) c FROM ipos').c > 0;
  setTimeout(() => { if (!hasIpos) syncIpos('first-run').catch(() => {}); refreshQuotes().catch(() => {}); }, 3000);

  // IPO sync check every minute
  setInterval(() => {
    refreshStatuses();
    const mins = Math.max(5, Number(setting('ipo_sync_minutes') || 30));
    const last = Date.parse(setting('last_ipo_sync') || 0) || 0;
    if (Date.now() - last >= mins * 60e3) syncIpos('scheduled').catch((e) => log('Scheduler', 'ipo-sync', 'error', e.message));
  }, 60e3);

  // Quotes: only while the market is open and someone viewed prices in the last 5 minutes
  let lastQuote = 0;
  setInterval(() => {
    const secs = Math.max(10, Number(setting('quote_refresh_seconds') || 30));
    if (Date.now() - lastQuote < secs * 1000) return;
    const demand = Date.now() - lastDemand < 5 * 60e3;
    const stale = Date.now() - (Date.parse(setting('last_quote_sync') || 0) || 0) > 30 * 60e3;
    if ((demand && isMarketHours()) || (demand && stale)) {
      lastQuote = Date.now();
      refreshQuotes().catch(() => {});
    }
  }, 5e3);
}
