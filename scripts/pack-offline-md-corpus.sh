#!/usr/bin/env bash
# Pack content-tip markdown for optional PWA soft-nav offline seed.
#
# Usage:
#   scripts/pack-offline-md-corpus.sh [--root <repo>] [--out <dir>]
#
# Writes:
#   $OUT/corpus-md.tar.gz
#   $OUT/md-pack-manifest.json
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/offline"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --root) ROOT="$(cd "${2:-}" && pwd)"; shift 2 ;;
    --out) OUT="${2:-}"; shift 2 ;;
    -h|--help) sed -n '2,14p' "$0"; exit 0 ;;
    *) echo "unknown arg: $1" >&2; exit 2 ;;
  esac
done

mkdir -p "$OUT"
TMP="$(mktemp -d)"
cleanup() { rm -rf "$TMP"; }
trap cleanup EXIT

LIST="$TMP/md.list"
(
  cd "$ROOT"
  find . -type f \( -name '*.md' -o -name '*.mdx' \) \
    ! -path './.git/*' \
    ! -path './node_modules/*' \
    ! -path './.next/*' \
    ! -path './.vercel/*' \
    ! -path './.venv*' \
    | sed 's|^\./||' \
    | sort
) >"$LIST"

ARCHIVE="$OUT/corpus-md.tar.gz"
if [[ ! -s "$LIST" ]]; then
  echo "no markdown files under $ROOT" >&2
  exit 1
fi

tar -C "$ROOT" -czf "$ARCHIVE" -T "$LIST"
BYTES="$(wc -c <"$ARCHIVE" | tr -d ' ')"
COUNT="$(wc -l <"$LIST" | tr -d ' ')"
TIP="$(git -C "$ROOT" rev-parse HEAD 2>/dev/null || true)"
NOW="$(TZ=America/New_York date +%Y-%m-%d)"

python3 <<PY
import json
out = r"""$OUT/md-pack-manifest.json"""
manifest = {
  "schema": "pt.offline-md-pack.v1",
  "sourceRepo": "paradigm-threat-files",
  "contentTip": r"""$TIP""",
  "packUrl": "/offline/corpus-md.tar.gz",
  "approxBytes": int("""$BYTES"""),
  "fileCount": int("""$COUNT"""),
  "generated": r"""$NOW""",
  "notes": "Optional soft-nav seed. Primary offline text pack is relay-ssr-cache SSR prefix.",
}
with open(out, "w", encoding="utf-8") as f:
    json.dump(manifest, f, indent=2)
    f.write("\n")
print("wrote", out, "bytes=$BYTES", "files=$COUNT")
PY

echo "[pack-offline-md] $ARCHIVE ($BYTES bytes, $COUNT files)"
