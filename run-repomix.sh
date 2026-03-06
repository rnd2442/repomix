#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CONFIG="${SCRIPT_DIR}/repomix.config.jsonc"
ENTRY="${SCRIPT_DIR}/bin/repomix.cjs"

if [[ ! -f "$ENTRY" ]]; then
  echo "Error: production build not found at $ENTRY" >&2
  echo "Run 'npm run build' first." >&2
  exit 1
fi

echo "Running repomix with config: $CONFIG"
node "$ENTRY" --config "$CONFIG" "$@"
