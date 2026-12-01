# Data changelog

## v1 — Original repository baseline

**Date:** 2026-12-01  
**Type:** Locked, immutable baseline  
**Baseline commit:** 8e263f19ebb6ef24ab7535b46edc8cf4b5573db3

- Preserved 3,111 programme records: 164 global Bachelor, 604 legacy Master's, 2,142 DAAD and 201 additional programme records.
- Created a derived directory of 528 universities, 358 funding references and 47 countries.
- Preserved 509 distinct source URLs.
- Flagged 12 records across 6 matching programme-identity groups as duplicate_review; none were removed.
- Preserved original source JSON files verbatim and extracted the Master's CSV from the original index.html.
- Kept existing browser-local application tracker functionality intact; private user entries are not published to GitHub.
- Verification: this is a historical baseline. Current programme availability, fees, deadlines, eligibility and funding require official-source verification.

The first promoted update after this baseline is v2, documented below. v2 is logically cumulative but stored as a compact overlay that points to v1; the build process resolves both layers without changing the v1 files.

## v2 — DAAD programme detail refresh

**Date:** 2026-12-01  
**Type:** Cumulative update; compact overlay; review status  
**Parent:** v1

- Storage: `snapshotMode: overlay`, with `parentVersion: v1`; `programme-updates.json` stores the 46 updated records rather than duplicating the full v1 files.
- Added 46 updated DAAD programme records, each with a new ID and a `supersedesId` link to its matching v1 record.
- Refreshed official university links and selected language/admission details where useful information was newly available.
- Preserved all 3,111 v1 programme records and appended 46 replacement rows, giving 3,157 historical programme rows. The active catalogue excludes the 46 superseded v1 IDs and therefore contains 3,111 active records.
- Retained all 528 universities, 358 funding references and 47 countries.
- No new university or scholarship records were promoted in this refresh.
- All updated programme records remain marked as requiring university-level verification.
