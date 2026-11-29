import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

export const DATA_DIR = path.resolve(process.env.DATA_DIR || 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

export const db = new DatabaseSync(path.join(DATA_DIR, 'site.db'));
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'editor',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  csrf TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS ipos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  symbol TEXT,
  exchange TEXT DEFAULT 'NSE, BSE',
  category TEXT DEFAULT 'mainboard',
  status_mode TEXT DEFAULT 'auto',
  status TEXT DEFAULT 'upcoming',
  open_date TEXT, close_date TEXT, allotment_date TEXT, refund_date TEXT,
  demat_date TEXT, listing_date TEXT,
  price_min REAL, price_max REAL, lot_size INTEGER, face_value REAL,
  issue_size TEXT, fresh_issue TEXT, ofs TEXT, issue_type TEXT DEFAULT 'Book Built Issue',
  gmp REAL, gmp_updated TEXT, listing_price REAL, current_price REAL,
  sub_qib REAL, sub_nii REAL, sub_rii REAL, sub_emp REAL, sub_total REAL, sub_updated TEXT,
  registrar TEXT, allotment_url TEXT, lead_managers TEXT, market_maker TEXT,
  logo_url TEXT, drhp_url TEXT, rhp_url TEXT, website TEXT,
  about TEXT, strengths TEXT, risks TEXT, financials TEXT, review TEXT,
  rating INTEGER, featured INTEGER DEFAULT 0, published INTEGER DEFAULT 1,
  locked INTEGER DEFAULT 0, source TEXT DEFAULT 'manual',
  meta_title TEXT, meta_description TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_ipos_symbol ON ipos(symbol);
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT, content TEXT, cover_url TEXT, tags TEXT,
  status TEXT DEFAULT 'draft',
  author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  views INTEGER DEFAULT 0,
  meta_title TEXT, meta_description TEXT,
  published_at TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS pages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  content TEXT,
  status TEXT DEFAULT 'published',
  show_in_menu INTEGER DEFAULT 0,
  show_in_footer INTEGER DEFAULT 1,
  menu_order INTEGER DEFAULT 0,
  meta_title TEXT, meta_description TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS watchlist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  symbol TEXT NOT NULL UNIQUE,
  name TEXT,
  sort INTEGER DEFAULT 0,
  enabled INTEGER DEFAULT 1
);
CREATE TABLE IF NOT EXISTS quotes (
  symbol TEXT PRIMARY KEY,
  kind TEXT DEFAULT 'stock',
  name TEXT, price REAL, change REAL, pchange REAL,
  open REAL, high REAL, low REAL, prev_close REAL,
  source TEXT, updated_at TEXT
);
CREATE TABLE IF NOT EXISTS api_sources (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  headers TEXT,
  mapping TEXT,
  default_category TEXT DEFAULT 'mainboard',
  exchange TEXT DEFAULT 'BSE',
  enabled INTEGER DEFAULT 1,
  last_status TEXT, last_run TEXT
);
CREATE TABLE IF NOT EXISTS sync_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source TEXT, action TEXT, status TEXT, message TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS gmp_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ipo_id INTEGER NOT NULL REFERENCES ipos(id) ON DELETE CASCADE,
  gmp REAL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_gmp_hist ON gmp_history(ipo_id);
CREATE TABLE IF NOT EXISTS brokers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  logo_url TEXT,
  plan TEXT,
  rating REAL,
  url TEXT,
  strip_text TEXT,
  button_text TEXT,
  button_color TEXT DEFAULT 'green',
  in_strip INTEGER DEFAULT 1,
  in_sidebar INTEGER DEFAULT 1,
  sort INTEGER DEFAULT 0,
  enabled INTEGER DEFAULT 1
);
CREATE TABLE IF NOT EXISTS push_subs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS alerts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ipo_id INTEGER NOT NULL REFERENCES ipos(id) ON DELETE CASCADE,
  title TEXT NOT NULL, body TEXT, url TEXT, result TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS broker_ratings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ipo_id INTEGER NOT NULL REFERENCES ipos(id) ON DELETE CASCADE,
  broker TEXT NOT NULL, rating TEXT NOT NULL, source_url TEXT NOT NULL, published_on TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_broker_ratings ON broker_ratings(ipo_id);
CREATE TABLE IF NOT EXISTS media (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  filename TEXT, url TEXT, mime TEXT, size INTEGER,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
`);

// Lightweight migrations for columns added after the first release
const addCol = (table, col, def) => {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);
  if (!cols.includes(col)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);
};
addCol('ipos', 'sector', 'TEXT');
// Table text and source links for the IPO page (see ipo-page.js), and the date the details were checked
for (const c of ['reservation', 'objects', 'fin_table', 'kpis', 'promoters', 'sources', 'facts_checked']) addCol('ipos', c, 'TEXT');
addCol('pages', 'kind', "TEXT DEFAULT 'page'"); // 'page' or 'guide'
addCol('pages', 'lang', "TEXT DEFAULT 'en'");

function norm(v) {
  if (v === undefined) return null;
  if (typeof v === 'boolean') return v ? 1 : 0;
  return v;
}
const args = (p) => (Array.isArray(p) ? p.map(norm) : [norm(p)]);

export const get = (sql, p = []) => db.prepare(sql).get(...args(p));
export const all = (sql, p = []) => db.prepare(sql).all(...args(p));
export const run = (sql, p = []) => db.prepare(sql).run(...args(p));

const colCache = {};
function columns(table) {
  if (!colCache[table]) colCache[table] = new Set(db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name));
  return colCache[table];
}
function pick(table, obj) {
  const cols = columns(table);
  return Object.entries(obj).filter(([k, v]) => cols.has(k) && k !== 'id' && v !== undefined);
}
export function insert(table, obj) {
  const e = pick(table, obj);
  const sql = `INSERT INTO ${table} (${e.map(([k]) => k).join(',')}) VALUES (${e.map(() => '?').join(',')})`;
  return Number(run(sql, e.map(([, v]) => v)).lastInsertRowid);
}
export function update(table, id, obj) {
  const e = pick(table, obj);
  if (!e.length) return;
  run(`UPDATE ${table} SET ${e.map(([k]) => `${k} = ?`).join(', ')} WHERE id = ?`, [...e.map(([, v]) => v), id]);
}
export function log(source, action, status, message) {
  run('INSERT INTO sync_logs (source, action, status, message) VALUES (?,?,?,?)', [source, action, status, String(message).slice(0, 1000)]);
  run('DELETE FROM sync_logs WHERE id NOT IN (SELECT id FROM sync_logs ORDER BY id DESC LIMIT 500)');
}
