#!/bin/bash
set -euo pipefail
TS=$(date -Iseconds)
URL="http://127.0.0.1:3000/api/health"
IMPORT_URL="http://127.0.0.1:3001/api/health"
HTTP=$(curl -sf -o /dev/null -w "%{http_code}" "$URL" 2>/dev/null || echo "000")
IMP=$(curl -sf -o /dev/null -w "%{http_code}" "$IMPORT_URL" 2>/dev/null || echo "000")
echo "[health] $TS http=$HTTP import=$IMP"
if [ "$HTTP" != "200" ]; then
  echo "[health] $TS FAIL http=$HTTP - attempting restart cosplay-gallery"
  systemctl restart cosplay-gallery
fi
if [ "$IMP" != "200" ]; then
  echo "[health] $TS FAIL import=$IMP - attempting restart cosplay-gallery-import"
  systemctl restart cosplay-gallery-import
fi
