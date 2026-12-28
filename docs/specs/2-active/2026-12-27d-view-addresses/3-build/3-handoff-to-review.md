---
created: 2026-12-28
updated: 2026-12-28
---

# Handoff to Review

2026-12-28, built on main from base commit `60d9329`, with `bun run verify` passing.

The build is commits 8d3bf8f, f186aa1, 6abd35a, 2077635 and e5dc58a. Commits ad6ea88 and e5f4f6b sit between them and belong to other specs.

Departures, each also written into the design files:

- The message that groups could not be kept is not added again while the session's message already holds it. Each change would otherwise repeat it.
- BrowserHistory (page, new) holds the calls to window.history, which the design left in usePageAddress. The hook would otherwise pass the size limits.
- reloadPage joins renderAlbum in src/testUtils/render-album.tsx, since several test files reload the page.
- After part of a comparison is deleted, the grid returns to the compared photos still in the album, not to all of them. useLastView is given only those.
- tsconfig.json gains noEmit. Without it, an error in TypeScript's own checks stopped fallow's type-aware pass, on main before step 5 too.

Checked in the built page in Chromium, against a stand-in API with made-up photos:

- A photo, a group and a comparison each came back after a reload, and the back and forward buttons worked at those addresses.
- A step every 25 ms through 300 photos never froze the view. The browser dropped 100 steps, and the address caught up 3 seconds after the last one. Going back then went from photo 300 to photo 200, as the design says.

Findings cleared:

- max-lines-per-function, buildScreens (src/page/hooks/grid/leaving-screens.ts): split out buildLeaving
- max-depth, GroupRepository.save (page session): split out GroupRepository.write
- max-lines-per-function, the test hooks in putting-photos-back.test.ts and session-album-remover.test.ts: shared keepSession and signal
- max-lines-per-function, usePageAddress (src/page/hooks/address/use-page-address.ts): split out showNextStep, and useShownAddress, useBackAndForward and useDroppedStep
- max-lines-per-function, useAlbumName (src/page/hooks/albums/use-album-name.ts): split out findListedName
- naming-convention, function parameters in use-album-name.ts, move-in-history.ts and render-album.tsx: gave them the Fn suffix, or stopped destructuring them
- unused-class-member, AlbumNavigator.showPhotos and AlbumNavigator.arrange (src/page/address/album-navigator.ts): both are used, and noEmit in tsconfig.json lets fallow see it
