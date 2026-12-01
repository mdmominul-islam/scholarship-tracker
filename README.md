# StudyPath

> **Study-abroad research and programme discovery platform**

### Live Website

**[Visit StudyPath →](https://mdmominul-islam.github.io/scholarship-tracker/)**

StudyPath helps students explore international university programmes, scholarships, admission requirements and study-abroad opportunities.

## Versioned data and review

All catalogue data is stored in immutable cumulative snapshots in data/versions/. The original baseline is v1. The latest snapshot is v2, which adds 46 updated DAAD programme records using supersedesId links while retaining all historical records. New information is added in later versions without overwriting previous records. Possible duplicates are marked duplicate_review and remain available for manual review.

- Data update tracker: data/UPDATE_TRACKER.md
- Data changelog: data/CHANGELOG.md
- Versioning policy: data/versions/README.md
- Content management guide: CONTENT-MANAGEMENT-GUIDE.md
- Review versions in the application: https://mdmominul-islam.github.io/scholarship-tracker/data-versions/

Automated DAAD refreshes are saved as review candidates in data/incoming/; they are not promoted to the live catalogue automatically.

## Student planning tools

The application includes shortlist, comparison, document checklist, application tracker, cost calculator and deadline planner tools. Individual planning entries remain in each visitor's browser storage; the repository does not hold a central database of private tracker entries.

## Research and information approach

Programme availability, tuition fees, eligibility requirements, funding, language requirements and deadlines can change. Users should verify current details through official university and scholarship-provider sources.

## Researcher

**Mominul Islam**  
**Public Health Researcher | Health & Social Research**

## Disclaimer

StudyPath is an independent project and is not affiliated with universities, governments, scholarship providers or immigration authorities. Information is provided for educational and planning purposes only.
