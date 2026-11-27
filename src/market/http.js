export const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

export async function fetchWithTimeout(url, opts = {}, ms = 15000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...opts, signal: ctrl.signal, redirect: 'follow' });
  } finally {
    clearTimeout(t);
  }
}

export async function getJson(url, headers = {}, ms = 15000) {
  const r = await fetchWithTimeout(url, { headers: { 'User-Agent': UA, Accept: 'application/json, text/plain, */*', ...headers } }, ms);
  if (!r.ok) throw new Error(`HTTP ${r.status} from ${new URL(url).host}`);
  const text = await r.text();
  try { return JSON.parse(text); } catch { throw new Error(`Non-JSON response from ${new URL(url).host}`); }
}
