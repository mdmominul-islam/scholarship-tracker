# Data update tracker

This tracker records each snapshot promoted into the live application dataset. Full university names, programme names, scholarship/funding names and source URLs are stored in the machine-readable `recordIndex` inside each version's `manifest.json`.

**How to read the counts:** The v1 row records the original baseline. Later rows show records promoted in that version; an updated programme is a replacement record, not a net-new active opportunity. Country and source URL columns show totals retained in that snapshot.

| Version | Update date | Data categories | Programme records promoted | University records promoted | Funding records promoted | Countries in snapshot | Source URLs in snapshot | Verification status |
|---|---|---|---:|---:|---:|---:|---:|---|
| v1 | 2026-12-01 | Original baseline: programmes, universities, funding references, countries | 3,111 baseline records | 528 baseline records | 358 baseline references | 47 | 509 | Historical baseline; current details require official-source review |
| v2 | 2026-12-01 | DAAD programme detail refresh | 46 updated replacement records | 0 | 0 | 47 | 509 | Review required; verify with universities |

## v1 review record

- University names: `data/versions/v1/manifest.json` → `recordIndex.universityNames`; full records in `universities.json`.
- Programme names: `recordIndex.programmeNames`; full records in `programmes.json`.
- Scholarship names: `recordIndex.scholarshipNames`; full funding-reference records in `scholarships.json`.
- Source URLs: `recordIndex.sourceUrls`; each programme/funding record also retains its associated source URL.
- Changes made: immutable source snapshots, stable IDs, version metadata, status fields and duplicate-review flags.
- Known limitations: records are historical and may need current verification. Funding text is not proof an award is open. Individual tracker entries are browser-local, not centrally stored in this repository.

## v2 review record

- Promoted 46 updated DAAD programme records with refreshed university URLs and selected admission/language details.
- The v2 source folder is a compact overlay: `manifest.json` declares `snapshotMode: overlay` and `parentVersion: v1`; `programme-updates.json` contains the 46 replacement records.
- Each v2 record uses a new ID and `supersedesId` to preserve the corresponding v1 record unchanged.
- The resolved v2 history contains 3,157 programme rows (3,111 v1 records plus 46 v2 replacements); 3,111 are active after the superseded v1 IDs are excluded from the live catalogue.
- The remaining 2,096 DAAD candidate records were not changed because no useful non-empty update was identified.
- No new university or scholarship records were promoted in this refresh.
- Updated records remain marked `Needs verification`; check current requirements directly with the university.

## New-version checklist

For every later version, record the version number, update date, category, promoted counts, names, source URLs, verification status, changes/corrections, duplicate-review flags and known limitations. Use `supersedesId` for corrections. Never delete old records automatically. The version-generation script inserts each new tracker row into the table above.
