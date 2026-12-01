# Data update tracker

This tracker records each snapshot promoted into the live application dataset. Full university names, programme names, scholarship/funding names and source URLs are stored in the machine-readable recordIndex inside each version's manifest.json.

| Version | Update date | Data categories | Programme records | Universities | Scholarship / funding records | Countries | Source URLs | Verification status |
|---|---|---|---:|---:|---:|---:|---:|---|
| v1 | 2026-12-01 | Original baseline: programmes, universities, funding references, countries | 3,111 | 528 | 358 | 47 | 509 | Historical baseline; current details require official-source review |

## v1 review record

- University names: data/versions/v1/manifest.json → recordIndex.universityNames; full records in universities.json.
- Programme names: recordIndex.programmeNames; full records in programmes.json.
- Scholarship names: recordIndex.scholarshipNames; full funding-reference records in scholarships.json.
- Source URLs: recordIndex.sourceUrls; each programme/funding record also retains its associated source URL.
- Changes made: immutable source snapshots, stable IDs, version metadata, status fields and duplicate-review flags.
- Known limitations: records are historical and may need current verification. Funding text is not proof an award is open. Individual tracker entries are browser-local, not centrally stored in this repository.

## New-version checklist

For every later version, record the version number, update date, category, added counts, names, source URLs, verification status, changes/corrections, duplicate-review flags and known limitations. Use supersedesId for corrections. Never delete old records automatically.
