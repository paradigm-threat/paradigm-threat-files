# PT chat log merge — counts and slug map

*Last updated: 2026-11-30*

## Pub1 inventory (2026-11-30)

| Location | Notes |
|----------|--------|
| `/opt/relay/chat/logs/` | Per-channel dirs of dated `*.jsonl` |
| `#pt` / `pt/` | ~134 lines (2026-11-27+ live cutover only) |
| Legacy `pt-*` | **42** dirs; largest: `pt-general` 1407, `pt-vaccine-population-control` 770, `pt-war` 455, `pt-genocide` 362 |
| Index | `/opt/relay/chat/logs/history.sqlite` (+ clevertree-live copy) |

Live joins already go to `#pt`. Historical merge had not been installed before this note.

## Slug → topic id

Canon: [`chat/topics.json`](../chat/topics.json). Legacy IRC slug is `pt-<slug>` without the prefix.

| Legacy slug | id | How |
|-------------|----|-----|
| general, off-topic, town-square, traffic, development | 0 | canonical / aliases |
| nukes | 1 | canonical |
| hollow-earth | 2 | canonical |
| cosmology | 3 | alias → cosmos-cosmology |
| mars | 4 | alias → cosmos-mars |
| ech-in-time | 5 | canonical |
| chronology | 6 | alias → history-chronology |
| maps | 7 | alias → history-maps |
| mudflood | 8 | alias → history-mudflood |
| rus-horde-tartaria | 9 | canonical |
| usury | 10 | alias → governance-usury |
| war | 11 | alias → governance-war |
| genocide | 12 | alias → governance-genocide |
| censorship | 13 | alias → influence-censorship |
| controlled-opposition | 14 | canonical |
| suppressed-tech | 15 | canonical |
| 5g … zombies-vampires (remaining legacy) | 16–37 | new human index rows |

Tooling: [`clevertree-chat/scripts/consolidate_pt_channels.py`](../../clevertree-chat/scripts/consolidate_pt_channels.py) + [`ops-pt-log-merge.md`](../../clevertree-chat/docs/ops-pt-log-merge.md). Reindex with `fan-edits/ops/chat/scripts/backfill-history-sqlite.mjs` after install (or upsert merged `#pt` only).

## Ops sequence

1. Curate `chat/topics.json` (done for the map above).
2. Dry-run consolidate on pub1; confirm **zero** unmapped slugs.
3. `--write` + `--install-dir /opt/relay/chat/logs/pt`.
4. Upsert into `history.sqlite` (channel `pt`).
5. Leave legacy `pt-*` dirs read-only until validation.
