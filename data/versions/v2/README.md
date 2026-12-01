# v2 — DAAD programme detail refresh

v2 is a logically cumulative snapshot stored as a compact source overlay.

- `snapshotMode: "overlay"` tells the build and validator to resolve this layer with its parent.
- `parentVersion: "v1"` identifies the full baseline that this overlay extends.
- `programme-updates.json` contains 46 updated DAAD programme records. Each has a new ID and a `supersedesId` link to its matching v1 record.
- `manifest.counts.programmes: 3157` is the resolved historical row count (3,111 v1 records plus 46 replacement rows), not the active catalogue count.
- The active catalogue contains 3,111 records: it keeps the 46 v2 replacements and excludes their superseded v1 counterparts.

The build materializes the complete v2 history for the application. All v1 source records remain unchanged. Updated admission, language, fee and deadline details still require verification with the relevant university.
