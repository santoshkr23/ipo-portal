// NSE India public website endpoints (unofficial). NSE requires cookies obtained
// from visiting the home page first, so we keep a small cookie jar.
import { UA, fetchWithTimeout } from './http.js';
import { setting } from '../settings.js';
import { parseDate, priceRange, num } from '../util.js';

let jar = '';
let jarAt = 0;
// Circuit breaker: when NSE blocks us, stop calling it for a while so pages and refreshes stay fast
let pausedUntil = 0;
let lastError = '';
export const resetBreaker = () => { pausedUntil = 0; };
export const status = () => ({ paused: Date.now() < pausedUntil, until: pausedUntil, lastError });
const base = () => (setting('nse_base') || 'https://www.nseindia.com').replace(/\/$/, '');

async function warm() {
  const r = await fetchWithTimeout(base() + '/', {
    headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'en-US,en;q=0.9' },
  }, 8000);
  if (r.status === 403) throw new Error('NSE blocked the request (HTTP 403 — bot protection)');
  const cookies = (r.headers.getSetCookie?.() || []).map((c) => c.split(';')[0]);
  jar = cookies.join('; ');
  jarAt = Date.now();
  await r.arrayBuffer().catch(() => {});
}

export async function nseGet(path) {
  if (Date.now() < pausedUntil) throw new Error(`NSE paused after an earlier failure (${lastError})`);
  try {
    if (!jar || Date.now() - jarAt > 4 * 60e3) await warm();
    const call = () => fetchWithTimeout(base() + path, {
      headers: {
        'User-Agent': UA, Accept: 'application/json, text/plain, */*', 'Accept-Language': 'en-US,en;q=0.9',
        Referer: base() + '/market-data/all-upcoming-issues-ipo', Cookie: jar,
      },
    }, 10000);
    let r = await call();
    if (r.status === 401 || r.status === 403) { await warm(); r = await call(); }
    if (!r.ok) throw new Error(`NSE HTTP ${r.status} for ${path}`);
    const text = await r.text();
    try { return JSON.parse(text); } catch { throw new Error(`NSE returned non-JSON for ${path} (possibly blocked)`); }
  } catch (e) {
    lastError = e.name === 'AbortError' || /aborted/i.test(e.message) ? 'timed out' : e.message;
    pausedUntil = Date.now() + 10 * 60e3;
    jar = '';
    throw new Error(lastError);
  }
}

const asArray = (d) => (Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []);

/** Map an NSE IPO record to our ipo columns */
export function mapNseIpo(r) {
  const series = String(r.series || r.securityType || r.issueType || '').toUpperCase();
  const [pmin, pmax] = priceRange(r.issuePrice || r.priceRange || r.priceBand);
  return {
    name: String(r.companyName || r.company || r.name || r.symbol || '').trim(),
    symbol: r.symbol || null,
    category: series.includes('SME') || series === 'ST' || series === 'SM' ? 'sme' : 'mainboard',
    exchange: series.includes('SME') ? 'NSE SME' : 'NSE',
    open_date: parseDate(r.issueStartDate || r.startDate),
    close_date: parseDate(r.issueEndDate || r.endDate),
    listing_date: parseDate(r.listingDate),
    price_min: pmin, price_max: pmax,
    // NSE usually sends a share count here, not rupees, so only keep values given in crore
    issue_size: /cr/i.test(r.issueSize || '') ? String(r.issueSize) : null,
    sub_total: num(r.noOfTime ?? r.subscription),
  };
}

export async function fetchIpos() {
  const out = [];
  const [cur, up, past] = await Promise.allSettled([
    nseGet('/api/ipo-current-issue'),
    nseGet('/api/all-upcoming-issues?category=ipo'),
    nseGet('/api/public-past-issues'),
  ]);
  const errors = [];
  for (const [res, label] of [[cur, 'current'], [up, 'upcoming'], [past, 'past']]) {
    if (res.status === 'fulfilled') asArray(res.value).forEach((r) => out.push({ ...mapNseIpo(r), _kind: label }));
    else errors.push(`${label}: ${res.reason.message}`);
  }
  if (!out.length && errors.length) throw new Error(errors.join('; '));
  return { items: out, errors };
}

export async function fetchQuote(symbol) {
  const d = await nseGet('/api/quote-equity?symbol=' + encodeURIComponent(symbol));
  const p = d.priceInfo;
  if (!p) throw new Error('No priceInfo for ' + symbol);
  return {
    symbol, name: d.info?.companyName || symbol, price: p.lastPrice, change: p.change, pchange: p.pChange,
    open: p.open, high: p.intraDayHighLow?.max, low: p.intraDayHighLow?.min, prev_close: p.previousClose, source: 'NSE',
  };
}

const WANT = ['NIFTY 50', 'NIFTY BANK', 'NIFTY NEXT 50', 'NIFTY MIDCAP 100', 'NIFTY IT', 'INDIA VIX', 'NIFTY SMALLCAP 100'];
export async function fetchIndices() {
  const d = await nseGet('/api/allIndices');
  return asArray(d).filter((i) => WANT.includes(i.index)).map((i) => ({
    symbol: i.index, name: i.index, price: i.last, change: i.variation, pchange: i.percentChange,
    open: i.open, high: i.high, low: i.low, prev_close: i.previousClose, source: 'NSE',
  }));
}
