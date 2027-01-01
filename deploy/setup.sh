#!/usr/bin/env bash
# Sets up (or updates) Vibes 2.0 on one Ubuntu 24.04 VPS. Safe to run again: that is also how you update.
#   sudo bash deploy/setup.sh register.example.com
set -Eeuo pipefail
trap 'echo "Setup stopped at line $LINENO. Nothing after that line was done." >&2' ERR

DOMAIN="${1:-}"
APP=/opt/vibes
SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

[[ $EUID -eq 0 ]] || { echo "Run this with sudo." >&2; exit 1; }
[[ "$DOMAIN" =~ ^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$ ]] || {
  echo "Usage: sudo bash deploy/setup.sh register.example.com   (lower case, no https://)" >&2; exit 1; }
[[ "$SRC" != "$APP" ]] || { echo "Run this from the uploaded copy, not from $APP." >&2; exit 1; }
# shellcheck source=/dev/null
. /etc/os-release
[[ "$ID" == ubuntu ]] || { echo "This script is written for Ubuntu 24.04." >&2; exit 1; }

# This script takes over the web server and firewall, so it must never touch a server that runs something else.
if [[ ! -f /etc/systemd/system/vibes-api.service ]]; then
  busy="$(ss -ltnH '( sport = :80 or sport = :443 or sport = :3001 or sport = :4000 or sport = :5432 )')"
  if [[ -n "$busy" ]]; then
    echo "Stopped, and nothing was changed: this server already runs something on a port this script needs." >&2
    echo "$busy" >&2
    echo "This script is only for an empty server. Installing it here could break the other project." >&2
    exit 1
  fi
fi

say() { printf '\n== %s\n' "$*"; }
as_vibes() { runuser -u vibes -- env HOME=/var/lib/vibes NEXT_TELEMETRY_DISABLED=1 "$@"; }

say "Installing Node.js, PostgreSQL and Caddy"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -yq ca-certificates curl gnupg rsync ufw postgresql
install -d -m 755 /etc/apt/keyrings
curl -fsSL https://deb.nodesource.com/gpgkey/nodesource.gpg.key | gpg --dearmor --yes -o /etc/apt/keyrings/nodesource.gpg
echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_24.x nodistro main" > /etc/apt/sources.list.d/nodesource.list
curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor --yes -o /etc/apt/keyrings/caddy.gpg
echo "deb [signed-by=/etc/apt/keyrings/caddy.gpg] https://dl.cloudsmith.io/public/caddy/stable/deb/debian any-version main" > /etc/apt/sources.list.d/caddy.list
chmod 644 /etc/apt/keyrings/*.gpg
apt-get update -q
apt-get install -yq nodejs caddy
systemctl enable --now postgresql

say "Creating the vibes user and database"
id vibes &>/dev/null || useradd --system --home-dir /var/lib/vibes --create-home --shell /usr/sbin/nologin vibes
# The user "vibes" signs in to PostgreSQL through the local socket, so there is no password to leak.
cd /
runuser -u postgres -- psql -tAc "SELECT 1 FROM pg_roles WHERE rolname = 'vibes'" | grep -q 1 || runuser -u postgres -- createuser vibes
if runuser -u postgres -- psql -tAc "SELECT 1 FROM pg_database WHERE datname = 'vibes'" | grep -q 1; then
  if [[ -f /opt/vibes/deploy/backup.sh ]]; then
    say "Backing up before the update"
    systemctl start vibes-backup.service
  fi
else
  runuser -u postgres -- createdb --owner=vibes vibes
fi

say "Copying the code to $APP"
install -d -o vibes -g vibes -m 755 "$APP"
rsync -a --delete --chown=vibes:vibes \
  --exclude=node_modules --exclude=.next --exclude=.env --exclude=.env.local --exclude=.claude --exclude=.git \
  "$SRC/server" "$SRC/web" "$SRC/deploy" "$APP/"

if [[ ! -f "$APP/server/.env" ]]; then
  cat > "$APP/server/.env" <<ENV
DATABASE_URL=postgres:///vibes?host=/var/run/postgresql&user=vibes
HOST=127.0.0.1
PORT=4000
WEB_ORIGIN=https://$DOMAIN
NODE_ENV=production
TRUST_PROXY=1
REGISTRATIONS_PER_MINUTE=1000
ENV
fi
sed -i "s|^WEB_ORIGIN=.*|WEB_ORIGIN=https://$DOMAIN|" "$APP/server/.env"
chown vibes:vibes "$APP/server/.env"
chmod 600 "$APP/server/.env"

say "Installing packages and building the site"
cd "$APP/server" && as_vibes npm ci --omit=dev --no-audit --no-fund
as_vibes npm run db:setup
cd "$APP/web" && as_vibes npm ci --no-audit --no-fund
as_vibes env NEXT_PUBLIC_API_URL="https://$DOMAIN" npm run build
cd /

say "Turning on auto-restart and daily backups"
install -d -o vibes -g vibes -m 700 /var/backups/vibes
install -m 644 "$APP"/deploy/vibes-*.service "$APP"/deploy/vibes-*.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable vibes-api vibes-web
systemctl enable --now vibes-backup.timer
systemctl restart vibes-api vibes-web

say "Turning on HTTPS for $DOMAIN"
sed "s/DOMAIN_GOES_HERE/$DOMAIN/" "$APP/deploy/Caddyfile" > /etc/caddy/Caddyfile
caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
systemctl enable caddy
systemctl reload-or-restart caddy

say "Firewall: only SSH, HTTP and HTTPS stay open"
while read -r port; do ufw allow "$port/tcp"; done < <(sshd -T | awk '$1 == "port" { print $2 }')
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443
ufw --force enable

say "Checking"
curl -fsS --retry 20 --retry-delay 1 --retry-all-errors http://127.0.0.1:4000/api/health; echo
curl -fsS --retry 20 --retry-delay 1 --retry-all-errors -o /dev/null http://127.0.0.1:3001/register
systemctl start vibes-backup.service
echo "The API, the site and a first backup all work."
if curl -fsS --retry 6 --retry-delay 5 --retry-all-errors -o /dev/null "https://$DOMAIN/api/health"; then
  echo "Live: https://$DOMAIN    Admin panel: https://$DOMAIN/admin/"
else
  echo "https://$DOMAIN does not answer yet. Check that its DNS A record points to this server, then: journalctl -u caddy -n 30"
fi
