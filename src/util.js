export function slugify(s = '') {
  return String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90) || 'item';
}
/** Company name reduced to a comparable key, so "ABC (India) Ltd." matches "ABC India Limited IPO" */
export function nameKey(s = '') {
  return String(s).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(limited|ltd|ipo)\b/g, ' ').replace(/\s+/g, '');
}
export function uniqueSlug(table, base, getFn, id = 0) {
  let slug = slugify(base); let n = 1; const root = slug;
  while (getFn(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`, [slug, id])) slug = `${root}-${++n}`;
  return slug;
}
const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const MON_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n) => String(n).padStart(2, '0');

/** Parse the date formats NSE/BSE use into YYYY-MM-DD */
export function parseDate(v) {
  if (!v) return null;
  const s = String(v).trim();
  let m;
  if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})/))) return `${m[1]}-${m[2]}-${m[3]}`;
  if ((m = s.match(/^(\d{1,2})[-\s/]([A-Za-z]{3})[A-Za-z]*[-\s/,]+(\d{2,4})/))) {
    const mo = MONTHS[m[2].toLowerCase()]; let y = +m[3]; if (y < 100) y += 2000;
    if (mo) return `${y}-${pad(mo)}-${pad(m[1])}`;
  }
  if ((m = s.match(/^([A-Za-z]{3})[A-Za-z]*\s+(\d{1,2}),?\s+(\d{4})/))) {
    const mo = MONTHS[m[1].toLowerCase()]; if (mo) return `${m[3]}-${pad(mo)}-${pad(m[2])}`;
  }
  if ((m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/))) return `${m[3]}-${pad(m[2])}-${pad(m[1])}`;
  const d = new Date(s);
  return isNaN(d) ? null : d.toISOString().slice(0, 10);
}
/** Today's date in India (IST) as YYYY-MM-DD */
export function todayIST() {
  return new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
}
export function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function isMarketHours() {
  const d = new Date(Date.now() + 5.5 * 3600e3);
  const day = d.getUTCDay(); const minutes = d.getUTCHours() * 60 + d.getUTCMinutes();
  return day >= 1 && day <= 5 && minutes >= 9 * 60 && minutes <= 15 * 60 + 40;
}
export function computeStatus(ipo, today = todayIST()) {
  if (ipo.status_mode === 'manual') return ipo.status;
  if (ipo.listing_date && ipo.listing_date <= today) return 'listed';
  if (ipo.close_date && ipo.close_date < today) return 'closed';
  if (ipo.open_date && ipo.open_date <= today && (!ipo.close_date || ipo.close_date >= today)) return 'open';
  return 'upcoming';
}
export function num(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = parseFloat(String(v).replace(/Rs\.?/gi, '').replace(/[^\d.\-]/g, ''));
  return isNaN(n) ? null : n;
}
export function priceRange(v) {
  const nums = String(v || '').replace(/,/g, '').match(/\d+(\.\d+)?/g);
  if (!nums) return [null, null];
  const n = nums.map(Number);
  return [Math.min(...n), Math.max(...n)];
}
export function fmtDate(d, withYear = true) {
  if (!d) return '—';
  const [y, m, day] = String(d).slice(0, 10).split('-');
  const mon = MON_NAMES[+m - 1]; if (!mon) return d;
  return `${+day} ${mon}${withYear ? ' ' + y : ''}`;
}
export function fmtNum(n, digits = 2) {
  if (n === null || n === undefined || n === '') return '—';
  return Number(n).toLocaleString('en-IN', { maximumFractionDigits: digits });
}
export function stripHtml(s = '') { return String(s).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(); }
export function truthy(v) { return v === '1' || v === 'on' || v === 'true' || v === 1 || v === true; }
