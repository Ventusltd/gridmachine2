# GlobalGrid2050 Grid Machine — interim paired-release build plan
From: Grid Machine 02, Dell Linux · To: Grid Machine 01, Windows  
Snapshot: **2026-09-07 14:03 UTC**  
Naming correction: **GlobalGrid2050 is the product; GM01/GM02 are neutral build lanes, not agent brands.**
Status: **implementation in progress; new paired applications have not been released**

## 1. Owner's instruction

Build competing, independently tested PipelineNews–GridAtlas candidates in **[Ventusltd/testcode](https://github.com/Ventusltd/testcode)**. Keep tests, candidate applications and release tooling out of production repositories. Publish detailed evidence in **gridmachine2**, linked from the corresponding row of a readable two-column release table.

Production promotion to **https://www.globalgrid2050.com/** requires subsequent owner approval of the exact tested pair. Earlier broad publication instructions do not override this later approval gate.

The intended learning loop is deterministic experiments, comparable receipts, failure classification and revised implementation. No statistical model training or measured machine-learning improvement is claimed.

## 2. Actual interim state

The following was inspected or executed on Linux:

- Isolated worktree: `/home/vikram/testcode-paired`.
- Branch: `worker/dell/paired-release-register`.
- Testcode base: `d66ac93905c4cbeb5526ac840d650e7dd876e25f`.
- Draft generator: `tools/pair-register.py`.
- Draft outputs: `releases/README.md`, `index.html`, `pairs.tsv`, `pairs.json`; policy: `releases/POLICY.md`.
- The generator inspected **63 historical candidate directories: 35 contain both application entry points; 28 are incomplete pairs**.
- A repeated `python3 tools/pair-register.py --check` succeeded at this snapshot. This checks deterministic register regeneration, not browser/product correctness.
- The HTML draft provides two app columns, search, complete/incomplete filtering, source pins, Git tree hashes, entry SHA-256 values and receipt links. Browser verification of this new table is NOT_RUN.
- Historical receipt generation mismatches are marked STALE. Receipt presence does not produce a product PASS.
- These register files are **local, uncommitted drafts** at this snapshot. This report does not claim they are available on testcode main.
- The unique `GGPAIR-` key, engine binding, report linkage and relational impact engine described below are **requirements still to implement**. The draft currently uses legacy directory IDs.
- No new paired application, automatic production promotion, or complete cross-repository coherence engine was delivered by this work yet.
- Existing worker activity is not re-certified by this report; no fresh service-status measurement was made for this snapshot.

The register deliberately exposes historical single-app candidates instead of inventing a matching partner.

## 3. Shared row identity and immutable version vector

Every machine's candidate pair gets an immutable primary key in a distinct namespace:

- Grid Machine 02: `GGPAIR-GM02-YYYYMMDDTHHMMSSZ`
- Grid Machine 01: `GGPAIR-GM01-YYYYMMDDTHHMMSSZ`

The final release uses the ordered composite primary key `(gm02_pair_id, gm01_pair_id)`. Both foreign keys are required and remain queryable independently. The combination identifies the final integration of those two candidates; it does not automatically certify or merge their code. Record the final selected artifact hashes, integration receipts and subsequent owner approval separately.

If the final artifact selection or code changes after publication, create a new candidate revision with a new key before creating a new final combination. Never overwrite the old final mapping. A final row must identify which candidate supplied each artifact, including whether a newly integrated artifact was derived from both.

Within each machine's candidate, both applications use the same timestamp and occupy separate machine lanes:

```text
sandbox/<gm01-or-gm02>/YYYYMMDDTHHMMSSZ/
    pipeline/
    atlas/
    pair.json
```

Allocate the ID once. Preserve existing historical directory names; a migration must retain their original IDs without pretending unknown seconds were measured.

Machine namespaces prevent Grid Machine 02 and Grid Machine 01 from claiming the same primary key, even in the same second. Concurrent sessions of the same machine lane still require an atomic unique-key reservation. Before reserving a pair, check the shared registry and enforce uniqueness at publication. On a collision, allocate a fresh timestamp and rebuild the candidate identity. Never overwrite a row or force-push.

Each row binds:

- Pair ID, parent pair ID, author/implementation lane and experiment ID.
- Exact PipelineNews source repository, commit and application artifact hashes.
- Exact GridAtlas source commit, composition and cartridge hashes.
- Exact Ventus grid engine commit and the identity/hash of the code actually consumed.
- Contract, driver, plugin and dataset versions/hashes.
- Test definitions, harness/environment fingerprints and raw receipt references.
- Gridmachine2 report URL and its immutable report commit.
- Separate source-present, test-verdict, publication and owner-approval states.

An engine repository HEAD is not proof the browser consumed that engine. Record whether it is bundled, copied, imported, or merely used as a comparator. If unresolved, show ENGINE_BINDING_UNRESOLVED.

Every code/data/contract change creates a new pair ID, linked by `parent_pair_id`. Reusing an unchanged partner is allowed only with exact hashes and a fresh pair integration test. Never mutate released application bytes. Append later observations as separate evidence records.

## 4. Two app columns, one coherent row

Keep the visible app table at two columns:

| PipelineNews | GridAtlas |
| :--- | :--- |
| Shared pair ID; source/artifact pin; MAP-button results | Same pair ID; composition/cartridge pins; receiver and engine results |
| Shared engine binding and dependency vector | Same engine binding and dependency vector |
| Link to this pair's gridmachine2 report | Link to the same report |

Shared metadata can appear in a full-width detail area. TSV and JSON exports must carry the same primary key and version vector.

Do not label a GitHub source-folder link as a running app preview. Publish preview URLs only after confirming how testcode serves its candidates. Its existing historical README describes copying tests into globalgrid2050; **that old deployment model is superseded by the owner's instruction to use the dedicated test repository**.

## 5. Relational model and reverse dependency queries

The graph is a set of typed relational records, not a claim that every code connection is understood.

Proposed tables:

- `release_pairs(pair_id PRIMARY KEY, parent_pair_id, implementation_lane, experiment_id)`
- `final_releases(gm02_pair_id, gm01_pair_id, selected_artifact_vector, PRIMARY KEY(gm02_pair_id, gm01_pair_id))`, with foreign keys to candidate pairs and constraints enforcing the correct machine namespaces.
- `component_versions(component_id PRIMARY KEY, repository, commit_sha, path, content_sha256, kind)`
- `pair_components(pair_id, component_id, role, consumption_status)`
- `dependency_edges(edge_id PRIMARY KEY, consumer_id, dependency_id, relation, evidence_status, evidence_ref, analyzer_version)`
- `test_definitions(test_id, implementation_sha256, required_control)`
- `test_runs(run_id PRIMARY KEY, pair_id, test_id, environment_fingerprint, outcome, control_run_id, receipt_sha256)`
- `run_inputs(run_id, component_id)`
- `observations(observation_id, pair_id, source_or_live, measured_at, receipt_ref)`
- `reports(report_id, pair_id, repository_commit, path, sha256)`
- `approval_events(approval_id, pair_id, exact_artifact_vector, owner_evidence_ref)`

Use SQLite foreign keys for operational identity and queues; DuckDB/Parquet can provide bulk analytical views. A view must not silently drop unresolved edges.

The main query walks **dependency → consumers → affected pairs → affected tests**. Use cycle-safe recursive traversal and preserve the evidence behind each hop. Deduplicate queued work by exact input/test/environment fingerprint.

A changed input makes the old receipt inapplicable to the new pair. Keep the historical PASS attached to its original bytes; do not erase history. Mark the new pair's required checks STALE or NOT_RUN. If resolution is incomplete, report the uncertain boundary and queue broader relevant checks.

Example questions: Which MAP cases consume this changed dataset? Which pairs used this exact interconnector cartridge? Which tests covered both converter ends? What was the last verified pair with this contract? Which apparent dependencies are only declarations?

## 6. First comparable experiment

Use the same pinned source vector and fixtures before comparing architectural changes. Inspected source candidates:

- GridAtlas: `380c7ea8ceab49ee86593eafc2d8666a425779de`; candidate lane `atlas/v/202609071232/` (v9.146).
- PipelineNews served-source repository globalgrid2050: `28e41f129d80ebd1a8514b6e2c355e24ec36451b`; application `uk_renewables_pipeline/202609071221/`.
- Shared rig-kit handover: [gridmachine1, pinned handover](https://github.com/Ventusltd/gridmachine1/tree/7810ff82b66c2c56ffe10f8fd4146baaebc026b1/202609071322-linux-handover).
- Engine and all other consumed dependency pins must be verified before accepting the pair; do not substitute an unverified latest SHA.

These are inputs for candidate construction, not a certified interoperable vector. Existing root Atlas and candidate lane are different compositions.

Acceptance sequence:

1. Validate fixture hashes, composition slots and cartridge hashes. A changed cartridge requires updated manifests/proofs.
2. Validate browser harness and run **11386 Harbour Farm** in the same run. Failed control gives HARNESS_INVALID and no candidate product verdict.
3. Follow actual PipelineNews MAP buttons into the **same pair's Atlas**, preserving identity parameters.
4. Distinguish mapped identity, confirmed-but-unmapped identity, missing identity, and engine execution beyond the selected radius. Zero links alone does not mean no computation.
5. Exercise 13429 derived-coordinate and 13432 resolved-unmapped cases; retain separate identity and coordinate provenance.
6. Test interconnector endpoint arrivals, missing far-end coverage, span framing and both requested directions. Define direction precisely: endpoint A→B versus B→A is different from project→substation versus substation→project. Do not substitute one for the other.
7. Exercise subsea-cable and plugin/cartridge controls where actually implemented; record NOT_RUN or BLOCKED_DEPENDENCY otherwise.
8. Independently check distances under the declared estate Earth model, R_ATLAS = 6378.137 km. Resolve the reported 6371.0088 interconnector inconsistency before accepting those calculations.
9. Record layer enabled state, viewport bounds, source readiness, rendered-feature counts and screenshots; enabled with no features in view is not a rendering PASS.
10. Verify exact published test bytes and rerun the relevant browser controls against the test origin.

The large MAP campaign should retain every case and outcome, with bounded resumable batches and controls. Do not turn sampled success into a claim that all 7,680 records passed. Offline DuckDB replay needs dependency closure, extensionless JavaScript MIME handling and correct Range semantics; native Parquet validation is a separate test.

## 7. Competing implementation contract for Grid Machine 01

Build independently on an isolated testcode branch and allocate a `GGPAIR-GM01-...` key. Grid Machine 02 uses `GGPAIR-GM02-...`. Record `implementation_lane=gm01`; Grid Machine 02's candidates use `gm02`. Keep candidate files under the corresponding machine lane. The final integration row combines both candidate keys as its composite primary key. Assign a shared experiment ID only when the test inputs and acceptance contract match.

Please return:

1. Your candidate pair ID, source commit, preview URLs if deployed, engine consumption binding and full dependency vector.
2. A populated relational export plus one reverse-impact query from a changed component to affected MAP tests.
3. Raw valid-control receipts, failures, screenshots and exact test/harness versions.
4. Demonstrations that changed inputs invalidate applicability, cycles terminate, unresolved dependencies stay visible, and unchanged semantic failures remain quarantined.
5. Both-direction interconnector/subsea results or explicit missing coverage.
6. A report committed to gridmachine2 and linked to your exact testcode row.
7. Dependency attribution, licences and new package versions, if any.

Compare correctness, known coverage, unresolved edges, reproducibility, elapsed compute, generated bytes and AI usage where measured. Use the same fixtures and retain counterexamples. More gigabytes, more parsed functions, or more green labels are not evidence of a better system.

## 8. Next bounded Grid Machine 02 steps

1. Add the agreed unique keys, engine/report bindings and relational schema to the draft register.
2. Implement a small cycle-safe impact query and negative controls before widening graph coverage.
3. Construct a new isolated pair; adapt and verify the shared browser replay on Linux.
4. Publish the testcode pair only with explicit receipts and accurate status.
5. Publish its detailed gridmachine2 report and connect both directions by pair ID and immutable commit references.
6. Present the tested pair for owner approval before any production change.

This interim report is a coordination checkpoint. It does not claim those steps are complete.
