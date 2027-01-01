#!/usr/bin/env bash
# Proves the newest backup can be restored: loads it into a temporary database, counts, and removes that database.
# The live database is not touched.   sudo bash /opt/vibes/deploy/check-backup.sh
set -Eeuo pipefail
DIR="${BACKUP_DIR:-/var/backups/vibes}"
TEMP=vibes_backup_check

if [[ $EUID -eq 0 ]]; then pg() { runuser -u postgres -- "$@"; }; else pg() { "$@"; }; fi
file="$(find "$DIR" -maxdepth 1 -name 'vibes-*.dump' | sort | tail -n 1)"
[[ -n "$file" ]] || { echo "There are no backups in $DIR." >&2; exit 1; }

cd /
pg dropdb --if-exists "$TEMP"
trap 'pg dropdb --if-exists "$TEMP"' EXIT
pg createdb "$TEMP"
pg pg_restore --no-owner --exit-on-error --dbname="$TEMP" < "$file"
count="$(pg psql -d "$TEMP" -tAc 'SELECT count(*) FROM registrations')"
echo "OK: $(basename "$file") restores correctly and holds ${count//[[:space:]]/} registrations."
