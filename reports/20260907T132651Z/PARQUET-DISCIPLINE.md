# Native offline Parquet CI

DuckDB 1.5.5 is isolated under `/home/vikram/.local/share/globalgrid-worker/python-packages`, inside the existing generated-storage accounting. Install/reproduce with:

```
python3 /home/vikram/.local/share/globalgrid-worker/pip.pyz install --only-binary=:all: --target /home/vikram/.local/share/globalgrid-worker/python-packages -r /home/vikram/VentusCatalogue/requirements-worker.txt
```

The data queue prioritizes Parquet, fingerprints input SHA + validator code + engine version, and preserves receipts. Each subprocess has the existing 25-second deadline, a 512 MB DuckDB memory budget, two threads, no disk spill, no extension autoinstall/autoload, and access only to its allowlisted input. The systemd worker's memory limit additionally bounds the process group. DuckDB's memory setting alone is not a whole-process memory cap.

A synthetic control must pass before profiling: valid two-row data, quoted text, a null coordinate, corrupt Parquet rejection and denied access to another file. The synthetic reference numbers do not constitute a real REPD or browser test.

Validation reads every row and every column in batches of 1,024. A metadata-only count is not accepted as decode coverage. Receipts include schema fingerprint, decoded rows, column null/nonfinite counts and conservative coordinate-name flags. Null coordinates remain missing information, not failed identities. No raw data values are copied into reports.

Schema hashes permit comparisons; no new schema is automatically promoted to a business contract. Unique IDs, joins, geographic topology and dataset provenance still need dataset-specific assertions. Corruption/errors/timeouts remain cached evidence until input or validator changes. Source hashes are checked against the catalogue and file movement is checked after the read.

Evidence: `reports/PARQUET-REPORT.json`, `state/parquet-control.json`, and existing `reports/DATA-PROFILES.json` under `/mnt/toshiba/GLOBALGRID_WORKER`. No converted copies of all datasets are created. The 100 GB rolling budget remains unchanged.

This native Linux validation does not prove DuckDB-WASM, MIME/Range replay, browser identity resolution or live release behaviour. Those are separate test lanes.
