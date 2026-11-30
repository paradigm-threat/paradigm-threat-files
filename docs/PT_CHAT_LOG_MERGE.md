# PT chat log merge — counts and slug map

*Last updated: 2026-11-30*

**SoT reminder:** live durability is Ergo **CHATHISTORY** on `#pt`. JSONL dirs and `history.sqlite` below are **caches / backfill inputs** for the merge into `#pt` + the search index — not a second write authority.

## Pub1 inventory (2026-11-30, post-merge + noise purge)

| Location | Notes |
|----------|--------|
| `/opt/relay/chat/logs/` | Per-channel dirs of dated `*.jsonl` (cache / audit) |
| `#pt` / `pt/` | **5407** tagged lines after merge + purge (was 5555; removed 148 SI-ask / E2E) |
| Legacy `pt-*` | **42** dirs kept read-only as backup |
| Index | `/opt/relay/chat/logs/history.sqlite` — reindexed for channel `pt` (5407 rows) |
| History API | `GET https://pub1.relaygateway.net/chat/api/history?channel=pt` |

Live joins already go to `#pt` (`CLEVERTREE_IRC_CONSOLIDATE_PT=1`). Historical merge **is installed**. Batch SI-ask IRC announces into `#pt` are gated off (clevertree-chat `batch_hooks`).

### Noise purge (2026-11-30)

| Reason | Removed |
|--------|--------:|
| `si_ask` | 134 |
| `e2e_nick` | 7 |
| `cutover` | 7 |
| **Total removed** | **148** |
| **Remaining** | **5407** |

Scripts: `clevertree-chat/scripts/purge_pt_noise.py`, `clevertree-chat/scripts/reindex_pt_history.mjs`.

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

Tooling: [`clevertree-chat/scripts/consolidate_pt_channels.py`](../../clevertree-chat/scripts/consolidate_pt_channels.py) + [`ops-pt-log-merge.md`](../../clevertree-chat/docs/ops-pt-log-merge.md). Reindex with `clevertree-chat/scripts/reindex_pt_history.mjs` (or fan-edits `backfill-history-sqlite.mjs`).

## Ops sequence (completed)

1. Curate `chat/topics.json` (done).
2. Consolidate legacy `pt-*` → tagged `#pt` JSONL (done; 5555 lines).
3. Upsert into `history.sqlite` (done).
4. Purge SI-ask / E2E noise → **5407**; reindex (done).
5. Leave legacy `pt-*` dirs read-only until cleanup is intentional.
