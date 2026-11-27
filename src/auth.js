import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { get, run, insert } from './db.js';

const TTL = 7 * 24 * 3600e3;
const secure = process.env.COOKIE_SECURE === '1';

export function ensureAdmin() {
  const count = get('SELECT COUNT(*) AS c FROM users').c;
  if (count > 0) return;
  const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url');
  insert('users', { name: 'Admin', email, password_hash: bcrypt.hashSync(password, 10), role: 'admin' });
  console.log(`\n[admin] Created first admin user: ${email}`);
  if (!process.env.ADMIN_PASSWORD) console.log(`[admin] Generated password: ${password}  (change it in Admin > Profile)\n`);
}

export function login(res, email, password) {
  const u = get('SELECT * FROM users WHERE email = ?', [String(email || '').trim().toLowerCase()]);
  if (!u || !bcrypt.compareSync(String(password || ''), u.password_hash)) return null;
  const token = crypto.randomBytes(32).toString('hex');
  run('INSERT INTO sessions (token, user_id, csrf, expires_at) VALUES (?,?,?,?)', [token, u.id, crypto.randomBytes(16).toString('hex'), Date.now() + TTL]);
  run('DELETE FROM sessions WHERE expires_at < ?', [Date.now()]);
  res.cookie('sid', token, { httpOnly: true, sameSite: 'lax', secure, maxAge: TTL, path: '/' });
  return u;
}

export function logout(req, res) {
  if (req.cookies.sid) run('DELETE FROM sessions WHERE token = ?', [req.cookies.sid]);
  res.clearCookie('sid', { path: '/' });
}

export function loadUser(req, res, next) {
  const t = req.cookies?.sid;
  if (t) {
    const s = get('SELECT s.csrf, s.expires_at, u.id, u.name, u.email, u.role FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?', [t]);
    if (s && s.expires_at > Date.now()) {
      req.user = { id: s.id, name: s.name, email: s.email, role: s.role };
      req.csrf = s.csrf;
    }
  }
  res.locals.user = req.user || null;
  res.locals.csrf = req.csrf || '';
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) return res.redirect('/admin/login?next=' + encodeURIComponent(req.originalUrl));
  next();
}

/** Run after body parsing: rejects POSTs without the session's CSRF token */
export function checkCsrf(req, res, next) {
  if (req.method !== 'POST') return next();
  const token = req.body?._csrf || req.get('x-csrf-token');
  if (!req.csrf || token !== req.csrf) return res.status(403).send('Invalid CSRF token. Reload the page and try again.');
  next();
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).send('Only admins can do this.');
  next();
}

export const hash = (p) => bcrypt.hashSync(p, 10);
export const verify = (p, h) => bcrypt.compareSync(p, h);
