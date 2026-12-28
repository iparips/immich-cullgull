---
created: 2026-12-28
updated: 2026-12-28
---

# Design Review Notes

## Design Review

2026-12-28. The reviewer's verdict was not ready, on nine findings that needed no decision from the user. All are fixed, so the design is ready to build.

### Des-1: No test runs TextMeasurer.measure [fixed]

The repo's gate fails on a function that no test runs, and stubCardRoom replaces this one in every planned test.

Fixed: unit-tests/7-card-hooks.md has two cases for it, with and without a canvas.

### Des-2: Albums that arrive after the card is drawn were not covered [fixed]

Cards are drawn before the other albums are read. A hook that measures only on mount would never measure the list, as a scratch test showed.

Fixed: CardAlbums always draws the measured box, and unit-tests/9-views.md has a case for albums that arrive later.

### Des-3: CullSessionFactory.buildChanges would pass its limit [fixed]

It has 18 of the 20 lines ESLint allows, and the design added at least three.

Fixed: interfaces/4-undo.md adds CullSessionFactory.buildAlbumChanges, and 6-tasks.md names the limit.

### Des-4: Two source references run past the end of their files [fixed]

album-menu.tsx has 62 lines and album-menu-choices.tsx has 40. The design cited 66 and 45.

Fixed: both ranges now end at the last line.

### Des-5: The moves folder was miscounted [fixed]

It holds nine files, not ten, so commit 1 leaves seven.

Fixed: both counts are corrected.

### Des-6: AlbumRemover's export was missing [fixed]

ESLint lets main.ts import server classes only from src/server/index.ts.

Fixed: interfaces/2-wire-and-server.md names the export.

### Des-7: Changed methods had no heading in the test plan [fixed]

CullSessionRepository.startAlbum, CullSessionRepository.finishAlbum, the other-albums route and useModal were missing.

Fixed: each is now named, with the tests that cover it.

### Des-8: Two cards in the wireframes did not match the measurements [fixed]

At 190 pixels the Group label wraps to a second row, which is why fewer albums fit. The pictures drew it on the first.

Fixed: both pictures are drawn again with the label wrapped.

### Des-9: Pseudocode named methods without their class [fixed]

unit-tests/5-taking-out-and-putting-back.md named three methods of CullSessionRepository without it.

Fixed: each now carries its class.
