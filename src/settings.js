import { all, run } from './db.js';

export const DEFAULTS = {
  site_name: 'IPO Pulse',
  tagline: 'Live IPO GMP, subscription status, allotment & stock market updates',
  logo_url: '',
  favicon_url: '',
  primary_color: '#0a6b4b',
  meta_description: 'Latest mainboard and SME IPOs in India: GMP, subscription status, allotment, listing gains and live NSE/BSE stock prices.',
  contact_email: '',
  footer_text: 'Information on this website is for educational purposes only and is not investment advice.',
  disclaimer_text: 'GMP (grey market premium) figures are unofficial and indicative only. Please consult a SEBI-registered advisor before investing.',
  social_twitter: '', social_telegram: '', social_youtube: '', social_instagram: '',
  menu: 'Home|/\nIPO|/ipo\nIPO GMP|/ipo-gmp\nSubscription|/ipo-subscription\nCalendar|/ipo-calendar\nStocks|/stocks\nBlog|/blog',
  head_code: '', ad_code: '',
  home_show_blog: '1',
  nse_enabled: '1', bse_enabled: '1', yahoo_enabled: '1',
  nse_base: 'https://www.nseindia.com',
  bse_sensex_url: 'https://api.bseindia.com/RealTimeBseIndiaAPI/api/GetSensexData/w',
  ipo_sync_minutes: '30',
  quote_refresh_seconds: '30',
  auto_publish_synced: '1',
  past_ipo_days: '120',
  public_api_enabled: '1',
  public_api_key: '',
  last_ipo_sync: '', last_quote_sync: '', starter_ipos: '', starter_guides: '', starter_details: '',
  alerts_enabled: '1', push_enabled: '1', telegram_enabled: '0', alert_delay_seconds: '60',
  site_url: '', telegram_token: '', telegram_chat: '', vapid_public: '', vapid_private: '',
};

let cache = null;
export function settings() {
  if (!cache) {
    cache = { ...DEFAULTS };
    for (const r of all('SELECT key, value FROM settings')) cache[r.key] = r.value;
  }
  return cache;
}
export const setting = (k) => settings()[k];
export function saveSettings(obj) {
  for (const [k, v] of Object.entries(obj)) {
    if (!(k in DEFAULTS)) continue;
    run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [k, v == null ? '' : String(v)]);
  }
  cache = null;
}
