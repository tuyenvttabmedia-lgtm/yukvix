#!/bin/bash
# Runtime OS packages required on the Yukvix VPS (ZIP import extract, etc.)
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq p7zip-full unzip unrar-free
command -v 7z
command -v unzip
command -v unrar || true
