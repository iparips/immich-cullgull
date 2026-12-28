---
created: 2026-12-27
updated: 2026-12-28
---

# Review Notes

## Design Review

2026-12-27. The reviewer's verdict was not ready. All nine findings are settled, the last by the user's answer to D9.

The page changed a lot after this round, so the design was rewritten against commit 432f307 and reviewed again below.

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

## Design Review (round 2)

2026-12-28, of the design rewritten against commit 432f307. The reviewer's verdict was not ready. All seven findings are fixed, so the design is ready.

### Des-10: The planned localStorage refusal does not work in happy-dom [fixed]

A spy on Storage.prototype is ignored once localStorage has been used. A scratch test here agreed.

Fixed: [4-storing-groups.md](unit-tests/4-storing-groups.md) spies on window's localStorage getter, which the same scratch test showed to work.

### Des-11: Step 1 breaks a test named only in step 5 [fixed]

use-screen.test.ts calls showGroup with a list of photo IDs, and step 1 makes it take a group's ID.

Fixed: step 1 in [5-tasks.md](5-tasks.md) names that test.

### Des-12: Two line ranges were off, and four files were missing from the references [fixed]

Fixed: [9-references.md](9-references.md) has the right lines, and lists cull-session.ts, album-grid.tsx, vite.config.mts and README.md.

### Des-13: The view of an unreadable album was not drawn [fixed]

Fixed: the [wireframes](wireframes/1-index.md) include it.

### Des-14: AlbumAddress.build, App and AlbumView had no heading in the test plan [fixed]

Fixed: [5-addresses.md](unit-tests/5-addresses.md) has them.

### Des-15: Some methods were named without their class [fixed]

Fixed where the class was not already in the heading above.

### Des-16: Text rules [fixed]

One file ran past 120 lines, three lacked a table of contents, one table was misaligned, and some bullets ran past two sentences.

Fixed: all are within the rules.
