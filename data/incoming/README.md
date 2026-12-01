# Incoming data candidates

Automated DAAD refreshes are saved here as unique timestamped candidate files. Candidate data is not part of the live application catalogue and does not replace the original source files.

Review candidates manually, verify official sources, and promote approved records through a new cumulative data/versions/vN/ snapshot. Mark possible duplicates duplicate_review. Do not delete or overwrite older records.

For manual promotion, create approved-additions.json with optional arrays: programmes, universities, scholarships, and countries. Then run npm run data:version -- --input data/incoming/approved-additions.json.
