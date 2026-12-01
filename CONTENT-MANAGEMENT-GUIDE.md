# StudyPath Content Management Guide

## Versioned data model

All live catalogue data comes from immutable cumulative snapshots in data/versions/vN/. The original repository records are preserved in data/versions/v1/; original root JSON sources and index.html remain unchanged. Every later version must retain all previous records unchanged and append additions or corrections. The build validator blocks missing or modified historical records.

Read data/versions/README.md before updating data. Record every promotion in data/UPDATE_TRACKER.md and data/CHANGELOG.md.

## Record statuses

Use original, new, updated, duplicate_review or verified. Keep stable unique IDs. For a correction, append a new record with a new ID, recordStatus updated and supersedesId pointing to the old record. Do not edit the old record. The application displays the latest corrected record while the historical record remains in the version files. Possible duplicates stay available for manual review.

## Add a new version

Prepare data/incoming/approved-additions.json with arrays for programmes, universities, scholarships and optionally countries. Run:

```bash
npm run data:version -- --input data/incoming/approved-additions.json
npm run build
```

Review the generated cumulative snapshot, manifest, changelog and update tracker. The validator blocks removal or modification of previous records.

## DAAD candidate refresh

The scheduled DAAD workflow writes a unique candidate file to data/incoming/. It does not overwrite daad-programmes.json or promote unreviewed records into the application. Verify candidates manually and promote approved additions into a new version.

## Combined application data

Before development and production builds, scripts/prepare-data.mjs reads the latest versioned snapshot and generates public/data/programme-catalogue.json, courses.json, countries.json, universities.json, scholarships.json and version-history.json. No automatic deduplication or deletion occurs.

## Existing application tracker and privacy

Individual visitors' shortlist, application progress, checklist and planning entries are stored in that visitor's browser localStorage. There is no central tracker-record database in this repository. Preserve the existing tracker application code; never publish private application or identity information.

## Review before deletion

No script or scheduled workflow deletes catalogue records. Any future deletion must be explicitly approved by the owner and documented; all previous version folders remain unchanged.
