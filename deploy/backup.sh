#!/usr/bin/env bash
# Saves the whole database to one file and keeps the last 14 days.
# Runs daily through vibes-backup.timer. By hand: sudo systemctl start vibes-backup
set -Eeuo pipefail
umask 077 # the files hold personal details: only the owner may read them

DB="${DATABASE_URL:-postgres:///vibes?host=/var/run/postgresql&user=vibes}"
DIR="${BACKUP_DIR:-/var/backups/vibes}"
file="$DIR/vibes-$(date -u +%Y%m%d-%H%M%S).dump"

trap 'rm -f "$file.part"' EXIT
pg_dump --format=custom --no-owner --file="$file.part" "$DB"
pg_restore --list "$file.part" | grep 'TABLE DATA public registrations ' > /dev/null # is it readable and complete?
mv "$file.part" "$file"

# Old files go only after a new one is safely saved
find "$DIR" -maxdepth 1 -name 'vibes-*.dump' -mtime +14 -delete
echo "Saved $file ($(du -h "$file" | cut -f1))"
