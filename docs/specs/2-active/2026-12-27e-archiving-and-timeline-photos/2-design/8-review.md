---
created: 2026-12-27
updated: 2026-12-27
---

# Review Notes

## Design Review

2026-12-27. The reviewer's verdict was not ready. All nine findings are fixed, so the stage is now ready. The build waits until the other session in this checkout is done, at the user's request.

### Des-1: Another session is changing code this design cites [fixed]

Uncommitted edits to the grid appeared during the review: AlbumCell moved to a new PhotoCells, and use-album-grid.ts began to read isTrashing.

Fixed: [4-tasks.md](4-tasks.md) says what they change here, now that they are commit cd109ac.

### Des-2: The test plan missed a test that ScopeFilter breaks [fixed]

src/immich/tests/favourite-reader.test.ts expects the exact filter, and a scratch test showed it fail with the new one.

Fixed: the plan names that file and its case.

### Des-3: The build order left out four methods [fixed]

TagRepository.tag, TagRepository.untag, MarkRepository.removeArchivedMarks and MarkRepository.restoreMark were in no step.

Fixed: they are in step 4.

### Des-4: Immich hides the Tags page until it is switched on [fixed]

The README told the user to open Tags. Immich v4.0.1 leaves that feature off by default, so the sidebar may not have it.

Fixed: the README text says where to switch it on.

### Des-5: Failing to remove the tags was only half described [fixed]

No text said that this failure also stops the delete, and the message left out the photos kept.

Fixed: the rule is stated, both messages are shown, and the plan has the case.

### Des-6: Some methods were named without their class [fixed]

They were in 3-finishing-a-group.md, 6-view-addresses.md and interfaces/2-shared.md.

Fixed: each names its class.

### Des-7: One line reference was off by a line [fixed]

PhotoTrasher.sendBatches starts at line 46, not 47.

Fixed: the reference says 46.

### Des-8: A line count was wrong [fixed]

buildRoutes in src/main.ts has 18 lines, not 20.

Fixed: the text says the new services would take it past the limit.

### Des-9: Two files lacked a table of contents, and some tables were misaligned [fixed]

5-readme.md and unit-tests/9-views.md have six or more sections.

Fixed: both have one, and the tables are aligned.
