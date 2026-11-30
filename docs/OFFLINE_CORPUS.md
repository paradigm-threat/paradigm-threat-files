# Offline corpus (SSR-cache-first)

Park PWA on `paradigmthreat.net` can download a full text library without cloning the fat tip or precaching every composed HTML document.

**Source of truth for article HTML:** catalog repo **`relay-ssr-cache`**, prefix `sites/paradigmthreat.net/` (shell + `*.body.html`). Parked Hosts compose the same fragments for live SEO navigations.

## Packs

| Pack | Approx size | Source | Same-origin URL |
|------|-------------|--------|-----------------|
| **SSR site prefix** (default “Download articles”) | ~50 MB / ~10 MB gzip | `relay-ssr-cache` after bake | `/offline/ssr-corpus.tar.gz` + `/offline/ssr-pack-manifest.json` |
| Markdown (optional soft-nav) | ~21 MB / ~7 MB gzip | `paradigm-threat-files` tip | `/offline/corpus-md.tar.gz` |
| Photos (optional) | ~948 MB | files tip rasters via path list | `/offline/photo-pack-manifest.json` then GET each path |
| Timeline markdown | ~2.3 MB | `paradigm-threat-timeline` (until `ssrCache`) | `/offline/timeline-md.tar.gz` |
| Video | — | **Excluded** | — |

Tip pointer (when publisher pack is not on the node yet): `/offline/ssr-pack-manifest.tip.json`.

## Bake → pack (publisher)

1. Content tip lands; publisher runs `relay-ssr-bake` / bake queue.
2. Queue hook (`relay-ssr-bake-queue.sh`) calls `pack-ssr-offline-corpus.sh` when `RELAY_SSR_OFFLINE_PACK=1` (default).
3. Artifacts land under `${RELAY_OFFLINE_PACK_ROOT:-/opt/relay/state/offline-packs}/paradigmthreat.net/`.
4. Gateway serves those paths for parked Host GETs (`src/git/offline_ssr_pack.rs`). Mesh wait on the bake push is unchanged; pack failure is non-fatal to the bake job.

Manual pack:

```bash
pack-ssr-offline-corpus.sh \
  --cache /path/to/relay-ssr-cache \
  --prefix sites/paradigmthreat.net/ \
  --out /opt/relay/state/offline-packs/paradigmthreat.net
```

## Optional packs (this repo)

```bash
# Soft-nav markdown seed
scripts/pack-offline-md-corpus.sh --out offline
# or into the publisher pack root:
scripts/pack-offline-md-corpus.sh --out /opt/relay/state/offline-packs/paradigmthreat.net

# Photo path list (commit the JSON; do not tar the rasters)
node scripts/pack-offline-photo-manifest.mjs

# Timeline markdown until timeline has catalog ssrCache
scripts/pack-offline-timeline-md.sh --out offline
```

Generated `*.tar.gz` under `offline/` are gitignored. Manifests stay tracked.

## Client behavior

- **UI:** `/offline.html` — Download articles / markdown / photos / timeline / Clear.
- **Installer:** `hooks/client/native/offlineCorpus.js` unpacks gzip+tar into Cache Storage (`pt-corpus-v1-*`).
- **Service worker:** `sw.js` — online NetworkFirst for navigations; offline compose `_shell.html` + mapped `*.body.html` on `<!--RELAY_SSR_BODY-->` (same idea as gateway `ssr_static_cache`). Opportunistic `.md` NetworkFirst; corpus md/timeline caches as fallback. Photos: SWR + photo corpus. No `skipWaiting`, `clients.claim`, or `location.reload`.
- **Park boot:** `park-host-common.js` registers `/sw.js` and loads the corpus installer script.

## Guards

`npm run` / `node scripts/check-pwa-safe.mjs` asserts SW compose uses shell+body marker, forbids whole-page HTML precache of every URL, and names `relay-ssr-cache` as the text pack SoT.

## Timeline later

When `paradigm-threat-timeline` gets catalog `ssrCache` (e.g. prefix `sites/timeline.paradigmthreat.net/`), switch that Host to the same SSR-prefix pack pattern and drop the markdown timeline pack as primary.

*Last updated: 2026-11-28*
