#!/usr/bin/env bash
# Re-deploy after uploading new code to /var/www/ipo-portal (keeps data/ and .env)
set -euo pipefail
cd /var/www/ipo-portal
npm install --omit=dev
pm2 restart ipo-portal
echo "Updated."
