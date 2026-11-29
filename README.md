# IPO Portal

An IPO information website (mainboard + SME IPOs, live GMP, subscription, allotment, calendar, listing gains), live NSE/BSE stock prices, a blog and CMS pages. It comes with a Studio-style admin panel where you manage everything.

- **Stack:** Node.js 22.13+ (24 recommended), Express, EJS, built-in SQLite (`node:sqlite`). There's no separate database server, no native modules, and no build step.
- **Data:** NSE India (IPOs, quotes, indices), BSE (SENSEX + any custom JSON feed) and Yahoo Finance (fallback prices + charts). Everything syncs on a schedule you set in the admin panel.

## Public site

| URL | What |
| --- | --- |
| `/` | IPO board (All / Mainboard / SME, table or grid), recently listed, blog, top brokers |
| `/ipo-gmp` | Live GMP report: counters, filters, sorting, GMP low/high |
| `/ipo`, `/ipo?status=open&type=sme&year=2026` | IPO lists |
| `/ipo/:slug` | IPO detail: price, lot, dates, timeline, subscription, GMP, financials, review |
| `/ipo-subscription`, `/ipo-calendar`, `/ipo-allotment-status` | Reports |
| `/stocks`, `/stocks/:symbol` | Live indices + watchlist with charts |
| `/sme-ipo`, `/sme-ipo-gmp`, `/upcoming-ipo`, `/ipo-listing-today` | SME, upcoming and listing-day pages that update from your IPO data |
| `/guides`, `/ipo-registrars`, `/ipo-alerts` | IPO guides (edit most of them in Admin → Pages), official registrar links and how to get alerts |
| `/blog`, `/blog/:slug`, `/:page-slug` | Blog and CMS pages |
| `/sitemap.xml`, `/robots.txt` | SEO |
| `/api/v1/ipos`, `/api/v1/quotes`, `/api/v1/posts` | Public JSON API (toggle + key in admin) |

## Admin panel (`/admin`)

- **Dashboard:** IPO counts, open IPOs, market, top posts, sync log.
- **IPO listings:** tabs (Open/Upcoming/Closed/Listed/Unpublished), search, sort, bulk publish/feature/lock/delete, **inline GMP & subscription editing**, one-click NSE/BSE sync, full edit form with a rich-text editor.
- **GMP alerts:** each GMP change shows on the website bell and can also go to browser notifications (needs HTTPS) and your Telegram channel. Alerts wait 60 seconds so you can fix typos.
- **IPO details:** company, reservation, use of funds, financials, ratios, promoters and sources. Type table rows as simple text. Lot sizes, the opening summary and FAQs are created automatically.
- **Broker ratings:** open an IPO, then **Broker ratings**, to add published ratings with source links.
- **Live stocks:** add/remove/reorder watchlist symbols, refresh prices.
- **Brokers & promos:** broker cards in the header strip and the "Top brokers" box (use your affiliate links).
- **Blog posts / Pages:** rich-text editor with an HTML mode, cover images, tags, SEO fields, drafts.
- **Media:** drag-and-drop uploads, copy URL.
- **API & data:** enable/disable NSE, BSE and Yahoo, sync intervals, test buttons, custom JSON sources with field mapping, sync log, public API key.
- **Settings:** name, tagline, logo, colour, menu, footer, socials, disclaimer, analytics/AdSense code.
- **Users:** admins and editors.

> **Locking:** tick "Lock" on an IPO, and later syncs won't overwrite your manual edits. Live subscription numbers still update.

## Run locally

```bash
cp .env.example .env      # set ADMIN_EMAIL / ADMIN_PASSWORD, COOKIE_SECURE=0 for http
npm install
npm start                 # http://localhost:3000  ·  admin at /admin
```

If you forget the admin password: `npm run reset-admin -- you@example.com NewPassword123`

## Deploy on a Hostinger KVM 2 VPS

1. In hPanel, set the VPS OS to **Ubuntu 24.04** (plain OS, no panel). Note the server IP.
2. At your domain registrar, add **A records** for `@` and `www` pointing to the VPS IP.
3. Get the code onto the VPS. The code is in the private GitHub repo `santoshkr23/ipo-portal`, so clone it:
   ```bash
   ssh root@YOUR_VPS_IP
   apt-get update && apt-get install -y git
   git clone https://github.com/santoshkr23/ipo-portal.git /var/www/ipo-portal
   ```
   Git asks for a username and password. Use your GitHub username, and for the password a
   [personal access token](https://github.com/settings/tokens) with read access to the repo (GitHub passwords don't work here).
   Alternatively, upload the folder with `scp -r ipo-portal root@YOUR_VPS_IP:/var/www/`, leaving out `node_modules/`, `data/` and `.env`.
4. SSH in and run the one-time setup:
   ```bash
   ssh root@YOUR_VPS_IP
   cd /var/www/ipo-portal
   bash deploy/setup-vps.sh yourdomain.com you@email.com
   ```
   This installs Node 24, PM2, Nginx, the UFW firewall, a free Let's Encrypt SSL certificate and daily backups. It also prints your admin login.
5. Open `https://yourdomain.com/admin`, sign in and change your password (Profile). Go to **API & data → Run IPO sync now**.

To update later, push your changes to GitHub from your PC, then on the VPS run `bash /var/www/ipo-portal/deploy/update.sh`. It pulls the latest code, installs packages and restarts the app. Your `data/` and `.env` stay untouched because git ignores them.

Useful commands: `pm2 logs ipo-portal`, `pm2 restart ipo-portal`, `pm2 status`.

## Docker

Run it on your own computer (needs Docker and Git), then open http://localhost:3000:

```bash
git clone https://github.com/santoshkr23/ipo-portal.git
cd ipo-portal
docker compose up -d --build
```

Update a Docker install on a Linux VPS. Run this as root:

```bash
curl -fsSL https://raw.githubusercontent.com/santoshkr23/ipo-portal/main/deploy/redeploy.sh | bash
```

This works even if the app folder isn't a Git folder. It builds the new version first, backs up the database to `/root/ipo-portal-backups`, and keeps your compose settings and data. If the new version doesn't start, it goes back to the old one.

## About NSE/BSE data

NSE and BSE don't have a free official API. This app reads the same public JSON their websites use, with proper cookies and headers. Those endpoints can change, and they sometimes block data-center IPs. When that happens:

- Prices and charts fall back to Yahoo Finance automatically.
- You can add any licensed data vendor (or a BSE feed) as a **custom JSON source** in Admin → API & data.
- You can always add or edit IPOs by hand. GMP is always manual, since no exchange publishes it.

Check the sync log in the admin panel to see what each source returned.
