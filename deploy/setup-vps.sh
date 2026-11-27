#!/usr/bin/env bash
# One-time setup on a fresh Hostinger KVM 2 VPS (Ubuntu 22.04 / 24.04).
# Run as root:  bash deploy/setup-vps.sh yourdomain.com you@email.com
set -euo pipefail
DOMAIN="${1:?Usage: setup-vps.sh <domain> <email-for-ssl>}"
EMAIL="${2:?Usage: setup-vps.sh <domain> <email-for-ssl>}"
APP_DIR=/var/www/ipo-portal

echo "==> System packages"
apt-get update -y
apt-get install -y curl git nginx ufw ca-certificates rsync openssl

echo "==> Node.js 24 LTS"
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 22 ]; then
  curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
  apt-get install -y nodejs
fi
npm install -g pm2

echo "==> App files"
mkdir -p "$APP_DIR"
if [ "$(pwd)" != "$APP_DIR" ]; then rsync -a --exclude node_modules --exclude data ./ "$APP_DIR"/; fi
cd "$APP_DIR"
npm ci --omit=dev || npm install --omit=dev
if [ ! -f .env ]; then
  cp .env.example .env
  PW=$(openssl rand -base64 15)
  sed -i "s/^ADMIN_EMAIL=.*/ADMIN_EMAIL=$EMAIL/; s/^ADMIN_PASSWORD=.*/ADMIN_PASSWORD=$PW/" .env
  echo "    Admin login: $EMAIL / $PW   (also saved in $APP_DIR/.env — change it after first login)"
fi
mkdir -p data public/uploads

echo "==> PM2"
pm2 start ecosystem.config.cjs || pm2 restart ipo-portal
pm2 save
pm2 startup systemd -u root --hp /root >/dev/null

echo "==> Nginx"
sed "s/example.com/$DOMAIN/g" deploy/nginx.conf > /etc/nginx/sites-available/ipo-portal
ln -sf /etc/nginx/sites-available/ipo-portal /etc/nginx/sites-enabled/ipo-portal
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

echo "==> Firewall"
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable

echo "==> HTTPS (Let's Encrypt)"
apt-get install -y certbot python3-certbot-nginx
certbot --nginx -d "$DOMAIN" -d "www.$DOMAIN" -m "$EMAIL" --agree-tos --non-interactive --redirect || \
  echo "    Certbot failed — point your domain's A records to this VPS IP, then run: certbot --nginx -d $DOMAIN -d www.$DOMAIN"

echo "==> Daily database backup (keeps 14 days)"
mkdir -p /var/backups/ipo-portal
cat > /etc/cron.daily/ipo-portal-backup <<EOF
#!/bin/sh
cd $APP_DIR && tar czf /var/backups/ipo-portal/backup-\$(date +%F).tgz data public/uploads
find /var/backups/ipo-portal -name 'backup-*.tgz' -mtime +14 -delete
EOF
chmod +x /etc/cron.daily/ipo-portal-backup

echo "Done! Open https://$DOMAIN/admin"
