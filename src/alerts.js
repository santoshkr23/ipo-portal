// GMP alerts: website bell, browser push and Telegram
import webpush from 'web-push';
import { all, get, run, insert, log } from './db.js';
import { setting, saveSettings } from './settings.js';
import { fetchWithTimeout } from './market/http.js';
import { fmtNum } from './util.js';

const MAX_SUBS = 20000;
const on = (k) => setting(k) === '1';

// ---------- Browser push ----------
/** Public VAPID key. Keys are created once and kept in the database: new keys would break every subscription. */
export function pushKey() {
  if (!setting('vapid_public') || !setting('vapid_private')) {
    const k = webpush.generateVAPIDKeys();
    saveSettings({ vapid_public: k.publicKey, vapid_private: k.privateKey });
  }
  return setting('vapid_public');
}

// Endpoints come from visitors, so only ever send to the browsers' own push services
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /^([a-z0-9-]+\.)*push\.services\.mozilla\.com$/, /^([a-z0-9-]+\.)+notify\.windows\.com$/, /^([a-z0-9-]+\.)*push\.apple\.com$/];
export function validSubscription(sub) {
  try {
    if (typeof sub.endpoint !== 'string' || sub.endpoint.length > 1000) return false;
    const u = new URL(sub.endpoint);
    if (u.protocol !== 'https:' || u.port || u.username || u.password) return false;
    if (!PUSH_HOSTS.some((h) => h.test(u.hostname))) return false;
    const { p256dh, auth } = sub.keys;
    const b64 = /^[A-Za-z0-9_-]+=*$/;
    return b64.test(p256dh) && b64.test(auth)
      && Buffer.from(p256dh, 'base64url').length === 65 && Buffer.from(auth, 'base64url').length === 16;
  } catch { return false; }
}

export function subscribe(sub) {
  const known = get('SELECT id FROM push_subs WHERE endpoint = ?', [sub.endpoint]);
  if (!known && get('SELECT COUNT(*) c FROM push_subs').c >= MAX_SUBS) return { ok: false };
  run(`INSERT INTO push_subs (endpoint, p256dh, auth) VALUES (?,?,?)
       ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth`,
  [sub.endpoint, sub.keys.p256dh, sub.keys.auth]);
  return { ok: true, isNew: !known };
}
export const unsubscribe = (endpoint) => run('DELETE FROM push_subs WHERE endpoint = ?', [endpoint]);

function vapidDetails() {
  const site = setting('site_url'); const mail = setting('contact_email');
  const subject = site.startsWith('https://') ? site : `mailto:${mail || 'admin@example.com'}`;
  return { subject, publicKey: pushKey(), privateKey: setting('vapid_private') };
}

/** Send one push. Returns 'sent', 'gone' (subscription removed) or 'failed'. */
export async function pushOne(row, payload) {
  try {
    await webpush.sendNotification(
      { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } },
      JSON.stringify(payload),
      { vapidDetails: vapidDetails(), TTL: 6 * 3600, timeout: 10000 },
    );
    return 'sent';
  } catch (e) {
    if (e.statusCode === 404 || e.statusCode === 410) { unsubscribe(row.endpoint); return 'gone'; }
    return 'failed';
  }
}

async function pushAll(payload) {
  const rows = all('SELECT * FROM push_subs');
  const n = { sent: 0, gone: 0, failed: 0 };
  for (let i = 0; i < rows.length; i += 50) {
    (await Promise.all(rows.slice(i, i + 50).map((r) => pushOne(r, payload)))).forEach((x) => { n[x]++; });
  }
  return n;
}

// ---------- Telegram ----------
export async function telegram(text) {
  const token = setting('telegram_token'); const chat = setting('telegram_chat');
  if (!token || !chat) throw new Error('Add the bot token and channel first');
  let res; let data;
  try {
    res = await fetchWithTimeout(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text }),
    }, 10000);
    data = await res.json();
  } catch {
    throw new Error('Could not reach Telegram'); // never surface the request URL, it contains the token
  }
  if (!data.ok) throw new Error(`Telegram: ${data.description || 'HTTP ' + res.status}`);
}

// ---------- GMP changes ----------
const money = (n) => `${n < 0 ? '-' : ''}₹${fmtNum(Math.abs(n))}`;
const pending = new Map(); // ipo id -> { from, timer }

/** Call after every GMP edit. Waits a little so corrected typos never reach visitors. */
export function gmpChanged(ipoId, from, to) {
  const id = Number(ipoId);
  const before = from ?? null;
  if (!on('alerts_enabled') || before === (to ?? null)) return;
  const p = pending.get(id);
  if (p) clearTimeout(p.timer);
  const origin = p ? p.from : before;
  const timer = setTimeout(() => {
    pending.delete(id);
    publishGmp(id, origin).catch((e) => log('Alerts', 'gmp', 'error', e.message));
  }, Math.max(0, Number(setting('alert_delay_seconds')) || 0) * 1000);
  pending.set(id, { from: origin, timer });
}

async function publishGmp(id, from) {
  const ipo = get('SELECT * FROM ipos WHERE id = ?', [id]);
  if (!on('alerts_enabled') || !ipo || !ipo.published || ipo.status === 'listed' || ipo.gmp == null || ipo.gmp === from) return;
  const price = ipo.price_max || ipo.price_min;
  const pct = price ? ` (${fmtNum((ipo.gmp / price) * 100, 1)}% of issue price)` : '';
  const title = `${ipo.name} IPO GMP: ${money(ipo.gmp)}`;
  const body = (from == null ? `First GMP update: ${money(ipo.gmp)}` : `${ipo.gmp > from ? 'Up' : 'Down'} from ${money(from)} to ${money(ipo.gmp)}`)
    + `${pct}. Unofficial.`;
  const url = `/ipo/${ipo.slug}`;
  const alertId = insert('alerts', { ipo_id: id, title, body, url });
  run('DELETE FROM alerts WHERE id NOT IN (SELECT id FROM alerts ORDER BY id DESC LIMIT 200)');

  const results = [];
  let failed = false;
  if (on('push_enabled')) {
    const n = await pushAll({ title, body, url, tag: `gmp-${id}` });
    results.push(`browser: ${n.sent} sent, ${n.gone} expired, ${n.failed} failed`);
    failed = failed || n.failed > 0;
  }
  if (on('telegram_enabled')) {
    try {
      const site = setting('site_url');
      await telegram(`${title}\n${body}${site ? `\n${site}${url}` : ''}`);
      results.push('Telegram: sent');
    } catch (e) { results.push(e.message); failed = true; }
  }
  const result = results.join(' · ') || 'website bell only';
  run('UPDATE alerts SET result = ? WHERE id = ?', [result, alertId]);
  log('Alerts', 'gmp', failed ? 'partial' : 'ok', `${title} — ${result}`);
}

/** Latest alerts for the website bell (only for IPOs that are still public) */
export const recentAlerts = () => (on('alerts_enabled')
  ? all(`SELECT a.id, a.title, a.body, '/ipo/' || i.slug AS url, a.created_at FROM alerts a
         JOIN ipos i ON i.id = a.ipo_id WHERE i.published = 1 ORDER BY a.id DESC LIMIT 20`)
  : []);
