#!/usr/bin/env bash
# Pack paradigm-threat-timeline markdown until that Host joins relay-ssr-cache.
#
# Usage:
#   scripts/pack-offline-timeline-md.sh [--timeline <repo>] [--out <dir>]
#
# Writes under --out (default: this repo's offline/):
#   timeline-md.tar.gz
#   timeline-pack-manifest.json
set -euo pipefail

FILES_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TIMELINE="${PARADIGM_THREAT_TIMELINE:-$(cd "$FILES_ROOT/../paradigm-threat-timeline" 2>/dev/null && pwd || true)}"
OUT="$FILES_ROOT/offline"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --timeline) TIMELINE="$(cd "${2:-}" && pwd)"; shift 2 ;;
    --out) OUT="${2:-}"; shift 2 ;;
    -h|--help) sed -n '2,14p' "$0"; exit 0 ;;
    *) echo "unknown arg: $1" >&2; exit 2 ;;
  esac
done

[[ -n "$TIMELINE" && -d "$TIMELINE" ]] || {
  echo "timeline repo not found (set --timeline or PARADIGM_THREAT_TIMELINE)" >&2
  exit 1
}

mkdir -p "$OUT"
TMP="$(mktemp -d)"
cleanup() { rm -rf "$TMP"; }
trap cleanup EXIT

LIST="$TMP/md.list"
(
  cd "$TIMELINE"
  find . -type f \( -name '*.md' -o -name '*.mdx' \) \
    ! -path './.git/*' \
    ! -path './node_modules/*' \
    | sed 's|^\./||' \
    | sort
) >"$LIST"

ARCHIVE="$OUT/timeline-md.tar.gz"
[[ -s "$LIST" ]] || { echo "no markdown in $TIMELINE" >&2; exit 1; }
tar -C "$TIMELINE" -czf "$ARCHIVE" -T "$LIST"
BYTES="$(wc -c <"$ARCHIVE" | tr -d ' ')"
COUNT="$(wc -l <"$LIST" | tr -d ' ')"
TIP="$(git -C "$TIMELINE" rev-parse HEAD 2>/dev/null || true)"
NOW="$(TZ=America/New_York date +%Y-%m-%d)"

python3 <<PY
import json
out = r"""$OUT/timeline-pack-manifest.json"""
manifest = {
  "schema": "pt.offline-timeline-md-pack.v1",
  "sourceRepo": "paradigm-threat-timeline",
  "contentTip": r"""$TIP""",
  "packUrl": "/offline/timeline-md.tar.gz",
  "approxBytes": int("""$BYTES"""),
  "fileCount": int("""$COUNT"""),
  "generated": r"""$NOW""",
  "notes": "Markdown pack until paradigm-threat-timeline gets catalog ssrCache under relay-ssr-cache.",
}
with open(out, "w", encoding="utf-8") as f:
    json.dump(manifest, f, indent=2)
    f.write("\n")
print("wrote", out, "bytes=$BYTES", "files=$COUNT")
PY

echo "[pack-offline-timeline] $ARCHIVE ($BYTES bytes, $COUNT files)"
