#!/usr/bin/env bash
# Updates the Docker version of IPO Portal to the latest code on GitHub. Run it on the VPS:
#   curl -fsSL https://raw.githubusercontent.com/santoshkr23/ipo-portal/main/deploy/redeploy.sh | bash
# It works even if the app folder isn't a Git folder. It keeps the current compose settings and data,
# backs up the database, and goes back to the old version if the new one doesn't start.
set -euo pipefail

NAME="${NAME:-ipo-portal}"
SOURCE="${SOURCE:-https://github.com/santoshkr23/ipo-portal.git#main}"
BACKUPS="${BACKUPS:-/root/ipo-portal-backups}"

fail() { echo; echo "STOPPED: $*" >&2; exit 1; }
label() { docker inspect "$NAME" -f "{{index .Config.Labels \"com.docker.compose.$1\"}}"; }

# The site is healthy when the home page and a file that only exists in the new version both load
healthy() {
  local i
  for i in $(seq 1 30); do
    if docker exec "$NAME" node -e "
      const b = 'http://127.0.0.1:' + (process.env.PORT || 3000);
      Promise.all(['/', '/css/theme.css'].map((p) => fetch(b + p)))
        .then((r) => process.exit(r.every((x) => x.ok) ? 0 : 1), () => process.exit(1));
    " >/dev/null 2>&1; then return 0; fi
    sleep 2
  done
  return 1
}

main() {
  command -v docker >/dev/null || fail "Docker isn't installed on this server."
  docker compose version >/dev/null 2>&1 || fail "Docker Compose isn't available on this server."
  if ! docker inspect "$NAME" >/dev/null 2>&1; then
    docker ps -a --format 'table {{.Names}}\t{{.Image}}\t{{.Ports}}'
    fail "There's no container called '$NAME'. Nothing was changed. Send a screenshot of the list above."
  fi

  local image old_id project dir files service data_dir
  image="$(docker inspect "$NAME" -f '{{.Config.Image}}')"
  old_id="$(docker inspect "$NAME" -f '{{.Image}}')"
  project="$(label project)"; dir="$(label project.working_dir)"
  files="$(label project.config_files)"; service="$(label service)"
  { [ -n "$project" ] && [ -n "$files" ] && [ -n "$service" ]; } || fail "'$NAME' wasn't created with Docker Compose. Nothing was changed."
  # Only replace an image built for this app, never a shared one such as node:24
  case "$image" in
    "$project-$service" | "$project-$service:latest" | "${project}_$service" | "${project}_$service:latest" | ipo-portal | ipo-portal:*) ;;
    *) fail "'$NAME' uses the image '$image', which this script can't update safely. Nothing was changed." ;;
  esac

  local compose=(docker compose -p "$project" --project-directory "$dir") f
  IFS=',' read -ra list <<<"$files"
  for f in "${list[@]}"; do
    [ -f "$f" ] || fail "The compose file is missing: $f. Nothing was changed."
    compose+=(-f "$f")
  done
  "${compose[@]}" config -q || fail "The compose file has an error. Nothing was changed."

  # The database must be in a volume or folder outside the container, or recreating it would erase the data
  data_dir="$(docker inspect "$NAME" -f '{{range .Config.Env}}{{println .}}{{end}}' | sed -n 's/^DATA_DIR=//p' | tail -n 1)"
  data_dir="${data_dir:-/app/data}"
  docker inspect "$NAME" -f '{{range .Mounts}}{{println .Type .Name .Destination}}{{end}}' \
    | awk -v d="$data_dir" '$NF == d && ($1 == "bind" || ($1 == "volume" && length($2) != 64)) { ok = 1 } END { exit !ok }' \
    || fail "The database isn't stored in a named volume or folder, so updating could erase it. Nothing was changed."

  echo "1/4 Building the latest version. Your site stays online..."
  local new="ipo-portal-update:$(date +%s)"
  docker build --pull -t "$new" "$SOURCE" || fail "The new version couldn't be built. Your site wasn't changed."

  echo "2/4 Backing up your data..."
  local backup; backup="$BACKUPS/$(date +%Y%m%d-%H%M%S)"
  mkdir -p "$backup"; chmod 700 "$BACKUPS" "$backup"
  docker stop "$NAME" >/dev/null
  if ! docker cp "$NAME:$data_dir/." "$backup/"; then
    docker start "$NAME" >/dev/null
    fail "The backup failed, so the update was cancelled. Your old site was started again."
  fi

  echo "3/4 Starting the latest version..."
  docker tag "$old_id" ipo-portal-old:previous
  docker tag "$new" "$image"
  if "${compose[@]}" up -d --no-build --no-deps --force-recreate "$service" && healthy; then
    echo "4/4 Checking your data..."
    docker exec "$NAME" node --disable-warning=ExperimentalWarning -e "
      const { DatabaseSync } = require('node:sqlite');
      const db = new DatabaseSync((process.env.DATA_DIR || 'data') + '/site.db', { readOnly: true });
      const n = (t) => db.prepare('SELECT COUNT(*) c FROM ' + t).get().c;
      console.log('    IPOs: ' + n('ipos') + ', posts: ' + n('posts') + ', pages: ' + n('pages'));
    " || echo "    Couldn't count the records. Check them in the admin panel."
    docker image rm "$new" >/dev/null 2>&1 || true
    echo
    echo "DONE: your site is now on the latest version. Open it and press Ctrl + F5."
    echo "Data backup: $backup"
    return 0
  fi

  echo "The new version didn't start properly. Its last messages:"
  docker logs --tail 30 "$NAME" 2>&1 || true
  echo "Going back to the old version..."
  docker tag "$old_id" "$image"
  "${compose[@]}" up -d --no-build --no-deps --force-recreate "$service" \
    || fail "The old version couldn't be restarted. Send a screenshot. Data backup: $backup"
  fail "The update didn't work, so the old version was started again. Send a screenshot. Data backup: $backup"
}

main "$@"
