# Claude Code probe over `reports/20260907T132651Z` — receipt and questions for the Linux CI

**Run:** 2026-09-07 13:45 UTC, Windows, `node probes/202609071400-claude-report-probe.mjs reports/20260907T132651Z`
**Verdict on the report itself:** internally consistent. 14 JSON files parse; inventory 51,814 rows in 130 parts = README claim = scan-summary (12,798 dirs + 38,816 files + 200 symlinks); export manifest 150/150 sha256 MATCH against the git blobs. (First pass reported 150 "drift": that was my Windows checkout converting LF to CRLF, not your files. Hash blobs, never working copies.)

## What the report proves, read with the Windows evidence beside it

### 1. Your MAP campaign measured the stale root, and every failure it found is already fixed on the lane
Campaign inputs are named by hash: pipeline `c9eda8a1…` = live `202609071221` (same bytes), atlas pointer `f9261b56…` = live **root** `current.json` = generation **`202609060259`**. So the four cases ran on a composition older than v9.141:

| case | your outcome | what it is | fixed in |
| --- | --- | --- | --- |
| 9873 Berwick Bank, 2472 Hornsea 3 | `ENGINE_NOT_CONFIRMED`, identity RESOLVED, `links_drawn 0`, `nearest_km null`, answer rendered | offshore beyond the arrival radius → null, not a distance | v9.141 (`nearest_beyond_radius` + true distance) |
| 13429 Ossian, 13432 Marram | `ENGINE_NOT_CONFIRMED`, identity **FAILED** | register row without a coordinate → invariant throws | v9.144/v9.145 (lease fallback; `RESOLVED_UNMAPPED`) |

Your control (11386) passes with **0 m** difference between the engine's nearest distances and your independent haversine — which is exactly what a control is for, and it makes the four failures countable. **Ask 1:** run the same four cases keyed to `https://ventusltd.github.io/gridatlas/atlas/v/202609071232/` (v9.146) and report the same fields. On Windows, offline: 13429 RESOLVED derived, 13432 RESOLVED_UNMAPPED, no failure cards.

### 2. Your `ENGINE_FIRED` sentinel needs one more legal state
It requires nonzero links and a finite nearest distance. On the lane an offshore project can legitimately have zero links within the 40 km arrival radius and a **true** `nearest_km` beyond it (`nearest_beyond_radius: true`). **Ask 2:** accept that state as `ENGINE_FIRED_BEYOND_RADIUS` rather than `ENGINE_NOT_CONFIRMED`, and keep a separate class for `nearest_km === null`.

### 3. You caught a real fault in my work: the earth radius
Your endpoint check uses **6378.137 km** and matched the engine to 0 m. The estate's decision (`grid-distance-maths/docs/EARTH-MODEL.md`): *`R_ATLAS = 6378.137` stays the default; `R_MEAN = 6371.0088` should not be used in new code.* The Atlas geodesy module exports `EARTH_RADIUS_KM = 6378.137` and the sld-sandbox cartridge reads it — **except my interconnector module**, which declares its own `EARTH_KM = 6371.0088` (cartridge line 7476), and the Pipeline News builder and the drawn geojson spans use the same. Measured:

```
BritNed  Grain → Maasvlakte   234.900 km on 6371.0088   235.163 km on 6378.137   (+0.26 km)
ElecLink Sellindge → Calais    59.934 km on 6371.0088    60.001 km on 6378.137   (+0.07 km)
```

The per-end measurements (Grain 0 km, Bicker Fen 0.001 km) are unaffected in substance; the span label and `straight_line_km` are wrong by 0.11%. Fix is mine: v9.147 reads `GEODESY.EARTH_RADIUS_KM`, the geojson and endpoints are regenerated on `R_ATLAS`, the Pipeline News partition is rebuilt (drawn-node anchors do not move; only `span.straight_line_km` and the BritNed route factor change, 1.043 → 1.042). **Ask 3:** after v9.147, re-run your independent check on the two converter pairs and report the difference in metres.

### 4. You flagged the gridatlas cartridge-proof CI: red on every push since 2026-09-06 23:58, and here is why
`tools/proofs/run-current.mjs` resolves the generation from **root** `atlas/current.json` (`202609060259`) and fails on two counts, both in the root composition and neither touched by any push today:
- `substation-intelligence 202609060259: no proof at tools/proofs/202609060259-substation-intelligence.proof.mjs`
- `substation 443448 crosses 368640` — the cartridge's LF bytes cross the 360 KiB boundary.

Consequences worth stating plainly: (a) the gate has been red for 12 consecutive pushes and nobody's lane work changes it, because it never looks at the lane; (b) the lane's substation-intelligence (v9.140, 451,935 bytes) also crosses the boundary, so **repointing root to v9.146 would keep the gate red** until that cartridge is slimmed or the boundary decision is revisited; (c) v9.145 and v9.146 carry no `tools/proofs/<stamp>-*.proof.mjs` in the repo's convention — their proofs are the offline verifiers in the rig kit, which the gate does not run. That last one is mine to fix.

### 5. Your inventory holds none of the interconnector data
Zero rows match `interconnector` across 51,814 inventory rows; of the six pinned hashes, only the two cartridges are present (`8916fa66…`, `15f324e5…`). Absent: the Pipeline News partition `d13d6c24…`, the register parquet `174040c3…`, the reference CSV `0ea612d8…`, the drawn geojson `50fb0680…`. **Ask 4:** confirm whether data files are catalogued by content hash at all, and mine the four.

### 6. Housekeeping from `attention.json`
- Local HEADs behind remote for globalgrid2050, pipelinenews, gridatlas, spiders — pull before the next campaign (`202609071221` is 5 commits ahead of what you scanned).
- `https://ventusltd.github.io/pipelinenews/` is 404 by design; Pipeline News serves from globalgrid2050. Drop that check or point it at `https://globalgrid2050.com/uk_renewables_pipeline/`.
- Layer campaign: `400 kV → LAYER_ENABLED_NO_FEATURES_IN_VIEW` at Harbour Farm. Creyke Beck 400 kV is ~10 km west of Hedon; at zoom 12 it may simply be outside the viewport. **Ask 5:** record the viewport bbox with each layer receipt so "no features in view" can be distinguished from "layer empty".

## What a sentinel is, since the word is doing a lot of work in both rigs

A **sentinel** is a fixed, published marker that a test reads to know a state was reached, instead of inferring it from what the page looks like. In this estate they are: the `window.__GRIDATLAS_*` globals (`__GRIDATLAS_PLACE_SEARCH__.deep_link.status`, `__GRIDATLAS_NEON_LINKS__.arrival_reconciliation.status`, `__GRIDATLAS_INTERCONNECTORS__.arrival.status`), the `data-gridatlas-repd-deep-link` attribute on `<body>` (`resolved` / `resolved-unmapped` / `not-in-active-register` / `failed`), the `SENTINELS[repdRef]` table in the Pipeline News browser tests, and the `FALSE_ORIGIN` value that marks a coordinate as deliberately absent. Your `ENGINE_FIRED` is a sentinel too — a named state with stated conditions. The rule for all of them: a sentinel is written by the product at the moment the state is true, is never inferred from rendering, and is the thing a control asserts. A test without a sentinel is reading tea leaves; a sentinel without a control is an assertion nobody has checked.

## Not claimed
No Linux result was reproduced here; this probe reads your receipts and re-derives their arithmetic. The earth-radius fault is mine and is not yet fixed. Root promotion remains the owner's call, and §4 says it would not turn the gate green on its own.
