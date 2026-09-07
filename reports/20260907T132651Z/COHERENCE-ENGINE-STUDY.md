# PipelineNews / GridAtlas Git-CI coherence engine study

Status: researched proposal based on local source inspection; additional packages below are recommendations, not installed capabilities.

The engine should connect evidence across versions. Its underlying structure must be a directed graph: dependencies are shared and cycles exist. A tree is a useful selected view, not the source of truth. Keep bulk node/edge tables in DuckDB/Parquet; load bounded release-specific subgraphs into NetworkX.

## Recommended additions, in order

1. NetworkX (NetworkX developers; BSD-3-Clause): affected descendants, dependency cycles, connected components and dependency ordering. Condensation contracts cycles into components but does not make their contents independently extractable. https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.condensation.html
2. jsonschema (Julian Berman and contributors; MIT): executable validation of worker receipts, package manifests and adapted app contracts. Existing documents with a `schema` label are not necessarily JSON Schema: write and test explicit adapters. Keep references offline and enable required format checks explicitly. https://python-jsonschema.readthedocs.io/en/stable/validate/
3. dependency-cruiser (Sander Verweij and contributors; MIT): resolve JavaScript/TypeScript module dependencies and apply boundary/cycle rules. Run pinned tooling with worker-owned configuration on pinned snapshots. Browser-generated, blob and dynamic imports still require runtime evidence. https://github.com/sverweij/dependency-cruiser
4. SQLGlot (SQLGlot contributors; MIT): SQL table/column lineage for actual queries used in data preparation. Supply DuckDB dialect and known schemas; dynamic SQL remains unresolved rather than fabricated lineage. https://sqlglot.com/sqlglot/lineage.html
5. Hypothesis (Hypothesis contributors; MPL-2.0): bounded property tests with saved failing examples. Test identity preservation, missing-coordinate behaviour and pointer/hash contracts. Python tests must exercise actual contracts or real app adapters, not a separate rewrite of product logic. https://hypothesis.readthedocs.io/en/latest/
6. Shapely (Shapely contributors; BSD-3-Clause, GEOS dependency with separate licence): geometry validation and point-on-surface checks when the lease-data lane is implemented. Honour CRS and geographic provenance; a point within a lease is not a project coordinate. https://shapely.readthedocs.io/en/latest/reference/shapely.point_on_surface.html

Do not add another dataframe stack or graph server yet. DuckDB already provides local relational computation; Pandera/Polars can be reconsidered when a concrete missing contract or performance measurement justifies them. Verify installed versions and their distributed licences before adopting the proposed packages.

## What inspection found

`gridatlas/contracts/atlas-v9-deep-link-contract.v1.json` explicitly distinguishes identity (`repd_ref`, `technology`) from optional coordinate/name evidence. `pipelinenews/tools/intelligence/202609012300-verify-atlas-deep-link-contract.mjs` already checks both applications and accepts a specific GridAtlas checkout. Reuse it on a pinned pair; never infer compatibility from two independently green branches.

The local GridAtlas REPD manifest records source and Parquet hashes, schema and readback counts. Its dated version is evidence for that version, not the newest register. Compare against the associated bytes before using its assertions.

Inspection found that the Babel parser emitted import records but analysis_engine.parse_job dropped them while merging results. This was fixed and deployed on 2026-09-07, with a regression test. Existing source packages are reanalysed incrementally under the new analyzer fingerprint. Static function calls remain unresolved or lexical evidence, not confirmed runtime edges.

## Evidence model

Nodes: repository, commit, file occurrence, content blob, function, cartridge, dataset version, contract version, test definition, test run, build artifact, release pointer and live observation.

Edges: contains, imports, calls, reads, transforms, implements-contract, tested-by, built-from, publishes, points-to and observed-as. Each edge carries evidence URI, source commit(s), analyzer version, time, and status: declared / static-resolved / runtime-observed / unresolved. Never silently promote a name match to a verified call.

Keep occurrences distinct from shared content hashes. Identical source in two releases shares a blob but may have different dependencies. Cross-repository evidence uses a commit vector such as `{pipelinenews: SHA, gridatlas: SHA, dataset: SHA256}` plus test and environment hashes.

## First bounded vertical slice

PipelineNews MAP button → deep-link builder → identity contract → GridAtlas resolver → REPD/lease data → mapped or resolved-unmapped state → published release bytes.

Read manifests and pinned Git blobs; resolve imports; attach actual existing proof receipts; validate data hashes/schema and declared key constraints; identify missing edges; queue the existing cross-repo test with explicit snapshots. Then add the real Harbour Farm browser control and missing-coordinate cases when Chromium's harness is repaired. Current browser/WASM coverage remains NOT_RUN/BLOCKED_HARNESS, not a green graph.

CI outcomes remain PASS, FAIL, BLOCKED_HARNESS, BLOCKED_DEPENDENCY, NOT_RUN, or STALE. Green requires matching inputs and valid controls. A changed dependency invalidates affected evidence. An unresolved dependency prevents claims of complete impact coverage; run broader relevant suites in that case.

## Distillation output

Produce candidate packages for identity contracts, pointer/deep-link adapters, pure calculations, data-source drivers and regression oracles. Each package receipt contains purpose, source commit/file/function spans, dependencies and unresolved captures, data contracts, offline fixtures, test results, licences, known limitations and extraction gate. An AST slice becomes a reusable package only after dependency closure and behavioural equivalence tests.

Artifacts should live in the existing Toshiba reports and timestamped run evidence, with compact state on disk and the existing rolling 100 GB policy. Emit nodes.parquet, edges.parquet, unresolved-edges.json, changed-impact.json, contract-drift.json and a human-readable selected tree. Do not start an additional daemon or AI polling loop: invoke incremental stages from the existing deterministic worker.

Acceptance: a deliberately changed URL parameter is detected across the pinned app pair; a changed Parquet hash invalidates dependent evidence; an older passing test cannot certify newer code; an unchanged semantic failure stays quarantined; a missing browser control cannot yield product PASS; and rebuilding from durable inputs recreates the same semantic graph. Benchmark the slice before increasing graph scope.

Attribution for packages already downloaded is recorded separately in THIRD-PARTY-ATTRIBUTION.json. This study adds no runtime dependencies.
