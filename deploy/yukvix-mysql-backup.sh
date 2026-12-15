#!/bin/bash
set -euo pipefail
ENV_FILE=/var/www/cosplay-gallery/.env
BACKUP_DIR=/var/backups/yukvix/mysql
RETENTION_DAYS=14
mkdir -p "$BACKUP_DIR"
# shellcheck disable=SC1090
source <(grep -E '^DATABASE_URL=' "$ENV_FILE" | sed 's/^/export /')
DB_URL=${DATABASE_URL#mysql://}
DB_USER=${DB_URL%%:*}
REST=${DB_URL#*:}
DB_PASS=${REST%%@*}
REST2=${REST#*@}
DB_HOSTPORT=${REST2%%/*}
DB_HOST=${DB_HOSTPORT%%:*}
DB_PORT=${DB_HOSTPORT##*:}
if [ "$DB_PORT" = "$DB_HOST" ]; then DB_PORT=3306; fi
DB_NAME=${REST2#*/}
DB_NAME=${DB_NAME%%\?*}
STAMP=$(date +%Y%m%d_%H%M%S)
FILE=$BACKUP_DIR/cosplay_gallery_${STAMP}.sql.gz
# --no-tablespaces avoids PROCESS privilege requirement
mysqldump -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" -p"$DB_PASS" \
  --single-transaction --quick --no-tablespaces \
  "$DB_NAME" | gzip -c > "$FILE"
find "$BACKUP_DIR" -name '*.sql.gz' -mtime +$RETENTION_DAYS -delete
echo "[backup] $(date -Iseconds) saved $FILE ($(du -h "$FILE" | cut -f1))"
