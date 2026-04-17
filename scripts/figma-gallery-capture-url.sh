#!/usr/bin/env bash
# Usage: ./scripts/figma-gallery-capture-url.sh <capture-uuid> [extra-hash-params]
set -euo pipefail
PORT="${PORT:-3000}"
ID="$1"
EXTRA="${2:-}"
EP_RAW="https://mcp.figma.com/mcp/capture/${ID}/submit"
EP_ENC=$(EP_RAW="$EP_RAW" python3 -c "import os, urllib.parse; print(urllib.parse.quote(os.environ['EP_RAW'], safe=''))")
DELAY="${FIGMA_DELAY:-4800}"
HASH="figmacapture=${ID}&figmaendpoint=${EP_ENC}&figmadelay=${DELAY}"
if [[ -n "$EXTRA" ]]; then HASH="${HASH}&${EXTRA}"; fi
URL="http://localhost:${PORT}/#${HASH}"
echo "$URL"
open "$URL"
