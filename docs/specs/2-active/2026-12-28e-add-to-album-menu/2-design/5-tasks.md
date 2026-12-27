---
created: 2026-12-28
updated: 2026-12-28
---

# Album Menu Build Order

## Before Starting

Wait until the grid console is merged into main. Then check this design against its code, and correct what has moved. The design was written against commit 2c16c43 of its branch.

## The Commits

Each leaves the tests green, and brings its own callers, since fallow fails code that nothing uses.

1. Move album-reader.ts and its test to src/immich/albums. Nothing else changes.
2. Add photos on the server. The wire models, AlbumReader.listAddable, AlbumWriter, LastAlbumRepository, AlbumAdder, AlbumAddRoutes, PageServer's log lines and main.ts.
3. Add to an album from the menu. PageApi.listAddableAlbums and PageApi.addToAlbum, AddedAlbums, AlbumAddReport, SessionAlbumAdder.addToAlbum, the hooks, AlbumMenu with AlbumMenuChoices, and the styles. AlbumSorter.sort becomes generic. The README's text goes here, in its form for this commit.
4. Add to a new album. PageApi.addToNewAlbum, SessionAlbumAdder.addToNewAlbum, NewAlbumForm and the "New album" button. The rest of the README's text goes here.

## Limits To Keep To

- buildRoutes in src/main.ts has 18 of its 20 lines, and favourites will add about two. The new services come from a helper, buildAlbumAddServices, spread into ApiServices as buildMoveServices is. Building the ArchiveRepository inside buildMoveServices makes room for that line.
- The menu is a whole of its own, as the console is. Its views go in src/page/views/grid/album-menu, and its hooks in src/page/hooks/grid/album-menu.
- A test file holds 240 lines, not counting blank ones and comments. album-grid.test.tsx is close to it, so the new cases go in files of their own.
- A hook is defined in a .ts file, never in a .tsx one.

## To Check While Building

A bare page with the same dialog, CSS and listeners passed the first four in headless Chrome on 2026-12-28, in the bottom right corner alone. Check them again in the real page, where the grid is behind. happy-dom does no layout, and closes no dialog on Escape. Check these in headless Chrome, with made-up photos and a stand-in for Immich:

- Near each corner of the window, the whole menu is on screen. The same in a window 300px high.
- Escape closes the menu with the focus in the search bar with text in it, on an album, and after a click on the heading.
- X and P mark no photo while the menu is open, wherever the focus is, and work again once it closes.
- A press outside closes the menu and selects no photo. A right-click on another photo opens it there.
- Dragging from the search bar to outside the menu does not close it.
- The backdrop does not dim the photos, and the shortcuts pane still does.
- Deep in a long grid, the message shows at the foot of the console.
- With 2,000 albums, the list narrows as fast as the user types.

Adding to a real album needs the user's key, so it is left to the [acceptance criteria](../1-requirements/3-acceptance-criteria.md).
