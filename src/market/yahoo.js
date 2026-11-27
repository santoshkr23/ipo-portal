// Yahoo Finance chart endpoint: used as a fallback for quotes/indices and for intraday charts.
import { getJson } from './http.js';

const INDEX_MAP = { 'NIFTY 50': '^NSEI', 'NIFTY BANK': '^NSEBANK', SENSEX: '^BSESN', 'INDIA VIX': '^INDIAVIX', 'NIFTY IT': '^CNXIT' };
export const toYahoo = (symbol) => INDEX_MAP[symbol] || (/[.^]/.test(symbol) ? symbol : `${symbol}.NS`);

export async function chart(symbol, range = '1d', interval = '5m') {
  const y = toYahoo(symbol);
  const d = await getJson(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(y)}?range=${range}&interval=${interval}`);
  const r = d?.chart?.result?.[0];
  if (!r) throw new Error('Yahoo: no data for ' + y);
  return r;
}

export async function fetchQuote(symbol) {
  const r = await chart(symbol, '1d', '1d');
  const m = r.meta;
  const prev = m.chartPreviousClose ?? m.previousClose;
  const price = m.regularMarketPrice;
  return {
    symbol, name: m.longName || m.shortName || symbol, price, change: price - prev, pchange: prev ? ((price - prev) / prev) * 100 : 0,
    open: r.indicators?.quote?.[0]?.open?.[0] ?? null, high: m.regularMarketDayHigh, low: m.regularMarketDayLow, prev_close: prev, source: 'Yahoo',
  };
}

export async function intraday(symbol, range = '1d') {
  const interval = { '1d': '5m', '5d': '15m', '1mo': '1d', '6mo': '1d', '1y': '1wk' }[range] || '5m';
  const r = await chart(symbol, range, interval);
  const closes = r.indicators?.quote?.[0]?.close || [];
  const points = (r.timestamp || []).map((t, i) => [t * 1000, closes[i]]).filter((p) => p[1] != null);
  return { symbol, prev_close: r.meta.chartPreviousClose, price: r.meta.regularMarketPrice, points };
}
