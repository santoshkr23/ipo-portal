// Generic JSON IPO source: lets the admin plug in any JSON endpoint (BSE public issues,
// a paid data vendor, etc.) and map its fields, from Admin > API.
import { getJson } from './http.js';
import { parseDate, priceRange, num } from '../util.js';

function findArray(d, depth = 0) {
  if (Array.isArray(d)) return d;
  if (!d || typeof d !== 'object' || depth > 3) return [];
  for (const v of Object.values(d)) {
    const a = findArray(v, depth + 1);
    if (a.length) return a;
  }
  return [];
}

const GUESS = {
  name: /^(company_?name|scrip_?name|issuer_?name|long_?name|name|company)$/i,
  symbol: /^(symbol|scrip_?id|scrip_?cd|scripcode|nse_?symbol)$/i,
  open_date: /(start|open)(ing)?_?(dt|date)|^start$/i,
  close_date: /(end|clos(e|ing))_?(dt|date)|^end$/i,
  listing_date: /listing_?(dt|date)/i,
  price: /price_?band|issue_?price|price_?range|^price$|offer_?price/i,
  lot_size: /lot|market_?lot|min_?(bid|order)_?qty/i,
  issue_size: /issue_?size|^size$/i,
  category: /^(series|segment|type|issue_?type|category|exchange_?platform)$/i,
};

function pickKey(sample, field, mapping) {
  if (mapping?.[field]) return mapping[field];
  return Object.keys(sample).find((k) => GUESS[field].test(k));
}

export function mapGeneric(rows, mapping = {}, defaults = {}) {
  if (!rows.length) return [];
  const keys = Object.fromEntries(Object.keys(GUESS).map((f) => [f, pickKey(rows[0], f, mapping)]));
  return rows.map((r) => {
    const v = (f) => (keys[f] ? r[keys[f]] : null);
    const [pmin, pmax] = priceRange(v('price'));
    const cat = String(v('category') || '').toUpperCase();
    return {
      name: String(v('name') || '').trim(),
      symbol: v('symbol') ? String(v('symbol')) : null,
      open_date: parseDate(v('open_date')),
      close_date: parseDate(v('close_date')),
      listing_date: parseDate(v('listing_date')),
      price_min: pmin, price_max: pmax,
      lot_size: num(v('lot_size')),
      issue_size: v('issue_size') ? String(v('issue_size')) : null,
      category: cat.includes('SME') ? 'sme' : defaults.category || 'mainboard',
      exchange: defaults.exchange || null,
    };
  }).filter((x) => x.name);
}

export async function fetchSource(src) {
  let headers = {}; let mapping = {};
  try { headers = src.headers ? JSON.parse(src.headers) : {}; } catch { throw new Error('Headers must be valid JSON'); }
  try { mapping = src.mapping ? JSON.parse(src.mapping) : {}; } catch { throw new Error('Field mapping must be valid JSON'); }
  const data = await getJson(src.url, headers);
  const rows = findArray(data);
  return { rows, items: mapGeneric(rows, mapping, { category: src.default_category, exchange: src.exchange }) };
}
