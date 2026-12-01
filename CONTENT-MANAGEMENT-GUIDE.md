# StudyPath Content Management Guide

## Versioned data model

All live catalogue data comes from immutable, logically cumulative snapshots in `data/versions/vN/`. The source storage mode can be a full snapshot or a compact overlay. The original repository records are preserved in `data/versions/v1/`; original root JSON sources and `index.html` remain unchanged.

The current v2 folder is an overlay, not a second complete copy of v1. Its manifest declares `snapshotMode: "overlay"` and `parentVersion: "v1"`; `programme-updates.json` stores 46 updated DAAD records. Each replacement has a new ID and a `supersedesId` link to the corresponding v1 record. The build resolves v1 plus those 46 updates into 3,157 historical programme rows. The active catalogue keeps the replacements and excludes the superseded v1 IDs, leaving 3,111 active programmes.

The manifest's `versionType: "cumulative"` describes the complete logical history. `snapshotMode` describes the physical source layout. Do not treat the 46 overlay rows as 46 net-new active study opportunities.

Read `data/versions/README.md` before updating data. Record every promotion in `data/UPDATE_TRACKER.md` and `data/CHANGELOG.md`.

## Record statuses

Use `original`, `new`, `updated`, `duplicate_review` or `verified`. Keep stable unique IDs. For a correction, append a new record with a new ID, `recordStatus: "updated"` and `supersedesId` pointing to the old record. Do not edit the old record. The application displays the latest corrected record while the historical record remains in the version files. Possible duplicates stay available for manual review.

## Add a new version

Prepare `data/incoming/approved-additions.json` with arrays for programmes, universities, scholarships and optionally countries. Run:

```bash
npm run data:version -- --input data/incoming/approved-additions.json
npm run build
```

The generator resolves the latest version first. If the latest source snapshot is an overlay, it reads the parent snapshot and applies the delta before adding approved records. It then writes the next version as a full snapshot with `snapshotMode: "full"` and `parentVersion` set to the previous version. This prevents an old overlay's storage mode from being carried into a full set of files.

Review the generated cumulative snapshot, manifest, tracker table row and changelog entry. The validator blocks removal or modification of previous records.

## DAAD candidate refresh

The scheduled DAAD workflow writes a unique candidate file to `data/incoming/`. It does not overwrite `daad-programmes.json` or promote unreviewed records into the application. Verify candidates manually and promote approved additions into a new version.

## Combined application data

Before development and production builds, `scripts/prepare-data.mjs` reads the latest versioned snapshot and generates `public/data/programme-catalogue.json`, `courses.json`, `countries.json`, `universities.json`, `scholarships.json` and `version-history.json`. Overlay versions are resolved from their parent plus delta; generated public version files are complete snapshots. The active catalogue excludes records superseded by a later ID, while historical snapshots retain them.

No automatic deduplication or deletion occurs.

## Existing application tracker and privacy

Individual visitors' shortlist, application progress, checklist and planning entries are stored in that visitor's browser `localStorage`. There is no central tracker-record database in this repository. Preserve the existing tracker application code; never publish private application or identity information.

## Review before deletion

No script or scheduled workflow deletes catalogue records. Any future deletion must be explicitly approved by the owner and documented; all previous version folders remain unchanged.
