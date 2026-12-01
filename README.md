<div align="center">

# StudyPath

### Your global education journey, organised.

Discover international study opportunities, explore university programmes and scholarships, and plan your next steps with one research-focused platform.

<p>
  <a href="https://mdmominul-islam.github.io/scholarship-tracker/">
    <img src="https://img.shields.io/badge/Explore%20StudyPath-Visit%20website-168C83?style=for-the-badge" alt="Visit StudyPath" />
  </a>
  <a href="https://mdmominul-islam.github.io/scholarship-tracker/data-versions/">
    <img src="https://img.shields.io/badge/Explore-Data%20history-173B57?style=for-the-badge" alt="Explore data history" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/Current%20snapshot-v2-173B57?style=flat-square" alt="Current snapshot v2" />
  <img src="https://img.shields.io/badge/Programme%20updates-46-168C83?style=flat-square" alt="46 programme updates" />
  <img src="https://img.shields.io/badge/Last%20catalogue%20update-01%20Dec%202026-64748B?style=flat-square" alt="Last catalogue update 1 December 2026" />
</p>

</div>

---

## At a glance

StudyPath brings international programme and funding information together with practical tools for organising an application journey.

| **3,111** | **528** | **358** | **47** | **509** |
|:---:|:---:|:---:|:---:|:---:|
| Active programmes | Universities | Funding references | Countries | Source URLs |

<sub>The v2 history contains 3,157 programme rows: 3,111 active records and 46 superseded v1 records retained for audit. The 46 v2 replacement records are included in the active 3,111.</sub>

## Explore the platform

| Area | What you can do |
|---|---|
| **Programme discovery** | Search international study programmes by degree, subject, institution and destination. |
| **University directory** | Explore universities and review their available programme information. |
| **Scholarship and funding references** | Browse funding information and follow the available source links. |
| **Student planning tools** | Build a shortlist, compare options, organise documents, track applications, estimate costs and plan deadlines. |
| **Research resources** | Use the platform's guidance and reference pages to support your study-abroad research. |

### Quick navigation

- [Home — Explore StudyPath](https://mdmominul-islam.github.io/scholarship-tracker/)
- [Course Finder](https://mdmominul-islam.github.io/scholarship-tracker/courses/)
- [Countries](https://mdmominul-islam.github.io/scholarship-tracker/countries/)
- [Universities](https://mdmominul-islam.github.io/scholarship-tracker/universities/)
- [Scholarships and funding](https://mdmominul-islam.github.io/scholarship-tracker/scholarships/)
- [Global Search](https://mdmominul-islam.github.io/scholarship-tracker/search/)
- [Resources](https://mdmominul-islam.github.io/scholarship-tracker/resources/)

---

## Data quality and version history

StudyPath uses an **immutable, logically cumulative data model**. A version may be stored as a full snapshot or a compact overlay. v1 is the full baseline; v2 is an overlay whose manifest points to v1 and whose `programme-updates.json` contains 46 replacement records. The build combines both layers into the complete history without changing v1.

<div align="center">

| Snapshot | Description | Records |
|:---:|---|---:|
| **v1** | Original baseline, preserved unchanged | 3,111 programmes |
| **v2** | DAAD programme detail refresh; 46 updated records | 3,157 total historical rows |

</div>

The 46 v2 records use new IDs and `supersedesId` links to their v1 counterparts. The complete v2 history therefore contains 3,157 rows, while the active catalogue displays 3,111 programmes by excluding the superseded v1 IDs and retaining the replacements. The v1 source snapshot remains unchanged.

### How updates are managed

- **Historical records are preserved.** Earlier snapshots are not silently overwritten or deleted.
- **Corrections are traceable.** Updated programme records use a new ID and a `supersedesId` link to the earlier record.
- **Possible duplicates remain reviewable.** Records marked `duplicate_review` are retained for manual assessment.
- **Incoming research is not published automatically.** Scheduled DAAD refreshes are saved under `data/incoming/` for review before promotion.
- **Verification status is visible.** The 46 records added in v2 still require university-level confirmation. Check current admission requirements, language evidence, fees and deadlines with the institution.

### Review the data

| Resource | Purpose |
|---|---|
| [Data Version History](https://mdmominul-islam.github.io/scholarship-tracker/data-versions/) | Compare snapshots and inspect catalogue records in the application. |
| [Data Update Tracker](data/UPDATE_TRACKER.md) | Review version dates, update counts and verification notes. |
| [Data Changelog](data/CHANGELOG.md) | Read the changes recorded for each snapshot. |
| [Versioning Policy](data/versions/README.md) | Understand the rules for preserving and updating records. |
| [Content Management Guide](CONTENT-MANAGEMENT-GUIDE.md) | Follow the workflow for reviewing and adding new data. |

---

## Student privacy

Personal planning entries—including shortlist items, application progress, checklists and planning notes—are stored in the visitor's own browser using local storage. They are not uploaded to a central StudyPath account database by this repository.

## Researcher and project maintainer

**Mominul Islam**  
*Public Health Researcher | Health & Social Research*

## Important information

StudyPath is an independent educational research and planning project. It is not affiliated with any university, government, scholarship provider or immigration authority.

Programme availability, tuition fees, admission criteria, language requirements, funding conditions and deadlines can change. Catalogue entries are provided as research references, not guarantees. **Always confirm current information with the official university or scholarship-provider website before applying.**

---

<div align="center">

**StudyPath · Explore carefully. Compare confidently. Plan your next step.**

</div>
