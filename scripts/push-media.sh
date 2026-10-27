#!/bin/bash
# Copy the lesson videos (media/, not in git) to the server's checkout, sending only new or changed files.
#   bash scripts/push-media.sh user@host:/path/to/aigepromo
# Run scripts/sync-lessons.mjs first, then deploy the code (git pull + build + pm2 restart) so lib/lessons.json matches.
set -euo pipefail
dest="${1:?usage: push-media.sh user@host:/path/to/aigepromo}"
cd "$(dirname "$0")/.."
rsync -av --delete --exclude '*.part.mp4' media/ "${dest%/}/media/"
