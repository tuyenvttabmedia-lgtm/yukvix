#!/bin/bash
set -euo pipefail
ENV_FILE=/var/www/cosplay-gallery/.env
CRON_SECRET=$(grep ^CRON_SECRET= "$ENV_FILE" | cut -d= -f2-)
JOB="$1"
PORT=3000
# ZIP import must run in WORKER_MODE=import (MemoryMax higher). HTTP is capped and must not download ZIPs.
if [ "$JOB" = "process-import-queue" ]; then
  PORT="${IMPORT_WORKER_PORT:-3001}"
fi
curl -s --max-time 300 -X POST "http://127.0.0.1:${PORT}/api/scheduled/${JOB}" \
  -H "X-Cron-Secret: $CRON_SECRET"
