import { get, insert } from './db.js';

const PAGES = [
  ['About Us', 'about-us', '<p>We track every mainboard and SME IPO in India — dates, price bands, GMP, subscription and allotment — and publish live NSE/BSE market prices.</p>'],
  ['Contact Us', 'contact-us', '<p>Write to us for corrections, feedback or advertising. Update this page from <strong>Admin &gt; Pages</strong>.</p>'],
  ['Privacy Policy', 'privacy-policy', '<p>We do not sell personal data. Edit this page with your own privacy policy from the admin panel.</p>'],
  ['Disclaimer', 'disclaimer', '<p>All information is for educational purposes only and is not a recommendation to buy or sell securities. GMP figures are unofficial. Data from NSE/BSE may be delayed.</p>'],
];

const WATCH = [
  ['RELIANCE', 'Reliance Industries'], ['TCS', 'Tata Consultancy Services'], ['HDFCBANK', 'HDFC Bank'],
  ['ICICIBANK', 'ICICI Bank'], ['INFY', 'Infosys'], ['SBIN', 'State Bank of India'], ['BHARTIARTL', 'Bharti Airtel'],
  ['ITC', 'ITC'], ['LT', 'Larsen & Toubro'], ['HINDUNILVR', 'Hindustan Unilever'], ['TATAMOTORS', 'Tata Motors'], ['ZOMATO', 'Eternal (Zomato)'],
];

export function seed() {
  if (!get('SELECT id FROM pages LIMIT 1')) {
    PAGES.forEach(([title, slug, content], i) => insert('pages', { title, slug, content, menu_order: i, show_in_footer: 1 }));
  }
  if (!get('SELECT id FROM watchlist LIMIT 1')) {
    WATCH.forEach(([symbol, name], i) => insert('watchlist', { symbol, name, sort: i }));
  }
  if (!get('SELECT id FROM posts LIMIT 1')) {
    insert('posts', {
      title: 'How to check IPO allotment status', slug: 'how-to-check-ipo-allotment-status', status: 'published',
      tags: 'IPO, Allotment, Guide', published_at: new Date().toISOString(),
      excerpt: 'A step-by-step guide to checking your IPO allotment on the registrar, NSE and BSE websites.',
      content: '<h2>1. Registrar website</h2><p>Open the registrar of the IPO (for example KFin Technologies or MUFG Intime), choose the company and enter your PAN, application number or DP ID.</p><h2>2. BSE / NSE</h2><p>Both exchanges offer an allotment status page. Select the issue, enter your PAN and submit.</p><h2>3. Your bank or UPI app</h2><p>If shares are allotted, the blocked amount is debited; otherwise the mandate is released.</p><p><em>Edit or delete this sample post from Admin &gt; Blog posts.</em></p>',
    });
  }
}
