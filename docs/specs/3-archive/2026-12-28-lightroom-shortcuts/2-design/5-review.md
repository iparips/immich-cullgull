---
created: 2026-12-28
updated: 2026-12-28
---

# Review Notes

## Design Review

2026-12-28. The reviewer's verdict was not ready, on form alone, with no defect in behaviour. All five findings are fixed, so the stage is ready for build.

### Des-1: The design had ten sections and no table of contents [fixed]

Fixed: it has one, and the changed files moved to a file of their own to make room.

### Des-2: The test plan had no heading for CompareToolbar [fixed]

Its two labels change, but their cases sat under CompareActions.

Fixed: CompareToolbar has its own heading and cases.

### Des-3: The test plan named methods without their class [fixed]

Fixed: CullSession.toggleMark, CompareActions.toggleCull and CompareActions.bringBackCulled are named in full.

### Des-4: An assumption could be checked already [fixed]

The reviewer timed the marks without drawing: 500 changes among 2,000 photos took about 35 ms.

Fixed: the assumption now covers only the drawing, which the manual check judges.

### Des-5: The index's status table was misaligned [fixed]

Fixed: its columns are padded.
