# Immutable versioned data policy

## Snapshot model

Each vN directory is a cumulative snapshot. A later version starts from the complete previous version and appends new records. Previous version folders are never edited or deleted. The application uses the latest snapshot, while the Data Version History page lets reviewers inspect and compare snapshots.

## Files in each version

- manifest.json: update date, counts, source URLs, record-name indexes, verification status, changes and limitations.
- programmes.json: cumulative programme records.
- universities.json: cumulative university records.
- scholarships.json: cumulative scholarship and funding-reference records.
- countries.json: country directory snapshot.
- source/: source files captured for the version, when applicable.

## Record status

- original: retained from the original baseline.
- new: newly collected record, awaiting verification.
- updated: a new corrected record; set supersedesId to the earlier record ID and keep the old record unchanged.
- duplicate_review: possible duplicate awaiting manual review; retain it.
- verified: checked against the relevant official source.

Every programme, university and scholarship record needs a stable unique ID, a version and a status. Do not reuse old IDs for corrections. The validator blocks missing or modified historical records.

## Create the next version

1. Prepare data/incoming/approved-additions.json with arrays named programmes, universities, scholarships, and optionally countries.
2. Run npm run data:version -- --input data/incoming/approved-additions.json.
3. Review the newly created cumulative snapshot and its manifest.
4. Run npm run build and inspect /data-versions/.
5. Review the GitHub diff and update tracker before merging.

The version script never removes old records. Programme identity matches are marked duplicate_review; no automatic deduplication occurs.

## DAAD candidate refresh

The scheduled DAAD workflow writes unique candidate files to data/incoming/. It does not overwrite the root daad-programmes.json or add unreviewed records to the live application catalogue. Verify candidates and promote approved records through a new version.

## Manual deletion policy

No script or scheduled workflow deletes catalogue records. Remove a record only after the owner explicitly approves the exact record and the decision is documented. Keep every older snapshot unchanged.

## Privacy

Individual application tracker entries are stored in each visitor's browser localStorage. There is no central tracker-record database in this repository. Do not publish private application, passport, financial, medical or identity information.
