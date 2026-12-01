# Immutable versioned data policy

## Logical snapshots and physical storage

Every version is **logically cumulative**: it retains the complete history from earlier versions and adds later records without silently changing or deleting old ones. Its source files may use either of two storage modes:

- **Full snapshot** — the version directory contains complete `programmes.json`, `universities.json`, `scholarships.json` and `countries.json` files.
- **Overlay snapshot** — the version directory contains a compact change layer. Its manifest declares `snapshotMode: "overlay"` and the immediately preceding `parentVersion`; the build combines the parent snapshot with the overlay records.

The manifest's `versionType: "cumulative"` describes the logical data model. `snapshotMode` describes how the version is stored on disk. These fields are not contradictory.

## Current v1 and v2 layout

- **v1** is the original full baseline. It contains 3,111 programme records, 528 universities, 358 funding references and 47 countries.
- **v2** is logically cumulative but physically stored as an overlay. Its manifest declares `snapshotMode: "overlay"` and `parentVersion: "v1"`; `programme-updates.json` contains 46 updated DAAD records.
- Each v2 replacement has a new ID and a `supersedesId` link to the earlier v1 record. The resolved v2 history therefore contains 3,157 programme rows (3,111 v1 rows plus 46 replacements). The active catalogue excludes the 46 superseded v1 IDs and contains 3,111 active programme records.
- The v1 source files remain unchanged. During the build, `prepare-data.mjs` materializes a complete v2 snapshot under `public/data/versions/v2/`; the compact source overlay remains in `data/versions/v2/`.

For an overlay, `manifest.counts` describes the resolved cumulative history, not only the number of rows physically stored in the overlay file. `addedRecordCounts` describes the records promoted in that version.

## Files in each version

- `manifest.json`: update date, counts, storage mode, parent version, source URLs, record-name indexes, verification status, changes and limitations.
- Full snapshots: `programmes.json`, `universities.json`, `scholarships.json` and `countries.json`.
- Overlay snapshots: the version-specific delta files, such as `programme-updates.json`, plus the manifest.
- `source/`: source files captured for the version, when applicable.

## Record status

- `original`: retained from the original baseline.
- `new`: newly collected record.
- `updated`: a new corrected record; set `supersedesId` to the earlier record ID and keep the old record unchanged.
- `duplicate_review`: possible duplicate awaiting manual review; retain it.
- `verified`: checked against the relevant official source.

Every programme, university and scholarship record needs a stable unique ID, a version and a status. Do not reuse old IDs for corrections. The validator blocks missing or modified historical records.

## Create the next version

1. Prepare `data/incoming/approved-additions.json` with arrays named `programmes`, `universities`, `scholarships`, and optionally `countries`.
2. Run `npm run data:version -- --input data/incoming/approved-additions.json`.
3. The generator must resolve the latest version first (including any overlay parent and delta), then write the next version as a full snapshot. Set `snapshotMode: "full"` and retain `parentVersion` only as provenance.
4. Review the new cumulative snapshot, manifest, tracker row and changelog entry.
5. Run `npm run build` and inspect `/data-versions/`.
6. Review the GitHub diff before merging.

The version script never removes old records. Programme identity matches are marked `duplicate_review`; no automatic deduplication occurs. Updated records must use a new ID and a valid `supersedesId`.

## DAAD candidate refresh

The scheduled DAAD workflow writes unique candidate files to `data/incoming/`. It does not overwrite the root `daad-programmes.json` or add unreviewed records to the live application catalogue. Verify candidates and promote approved records through a new version.

## Manual deletion policy

No script or scheduled workflow deletes catalogue records. Remove a record only after the owner explicitly approves the exact record and the decision is documented. Keep every older snapshot unchanged.

## Privacy

Individual application tracker entries are stored in each visitor's browser `localStorage`. There is no central tracker-record database in this repository. Do not publish private application, passport, financial, medical or identity information.
