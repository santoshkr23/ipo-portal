#!/usr/bin/env bash
# Re-deploy the latest code (keeps data/ and .env).
# If the app was cloned from GitHub this pulls the newest commit first;
# otherwise upload the new files yourself before running it.
set -euo pipefail
cd /var/www/ipo-portal
if [ -d .git ]; then git pull --ff-only; fi
npm install --omit=dev
pm2 restart ipo-portal
echo "Updated."
