---
created: 2026-12-27
updated: 2026-12-27
---

# Review Notes

## Design Review

2026-12-27. The reviewer's verdict was not ready. All nine findings are settled, the last by the user's answer to D9.

The code has changed since the review. Before the build starts, check the design's line numbers and names against it, "Photos not in an album" above all: the whole timeline has replaced it.

### Des-1: D9 is still open [fixed]

The design puts the chosen year in the address on a recommendation alone.

Fixed: the user settled D9 in [6-decisions.md](6-decisions.md) as the design has it.

### Des-2: Holding an arrow key is not safe in Chromium [fixed]

The design said every step of a fast run is taken. The reviewer saw the 201st dropped, and a second run here agreed: 119 of 400 steps at 30 ms apart.

Fixed: [3-addresses.md](3-addresses.md) has the figures, and usePageAddress.push shows the address anyway and tries again.

### Des-3: The year filter had no interface or test plan [fixed]

GridFilter and AlbumAddress.chooseYear were in prose only, and the code they build on is now committed.

Fixed: both are in the interfaces and the test plan, with useScreen's chooseYear.

### Des-4: Line references had drifted [fixed]

Another session committed twice during the review, and one range ran past the end of its file.

Fixed: they are checked against commit a695f47.

### Des-5: The planned tests would break ESLint's file limit [fixed]

use-cull-session.test.ts has 227 of 240 lines.

Fixed: new cases go in kept-groups.test.ts and groups-by-id.test.ts.

### Des-6: GridActions.selectGroupOf was not named [fixed]

It passes an index to CullState.selectGroup, which will take an id. A button test in album-grid.test.tsx breaks too.

Fixed: both are in the interfaces and the test plan.

### Des-7: The tests did not reset the address [fixed]

happy-dom keeps the address between tests, so a second test in app.test.tsx would open an album.

Fixed: the shared setup pushes an address before each render.

### Des-8: A closed album could overwrite newer groups [fixed]

useCullSession has no cleanup, so a delete still running after going back would write its old list of groups.

Fixed: an AbortSignal stops GroupRepository.save once the album is closed.

### Des-9: Text rules [fixed]

[3-addresses.md](3-addresses.md) had six sections and no table of contents, and ten bullets ran past two sentences.

Fixed: it has one, and the bullets are shortened.
