---
created: 2026-12-28
updated: 2026-12-28
---

# Handoff To Review

Built on 2026-12-28 from base commit 9b1cd87. The last commit passed the gate, `bun run verify`.

## Departures

- The console starts beside the album's header, through a CSS grid on .album, not a flex row below the header. Below it, the console's foot and its message were under the end of the window at the top of the page. 5-controls.md now says so.
- GridRows finds a photo's month with findLast, not a binary search. Moving the focus in 40,000 photos over 35 months took 19 ms at most. 3-month-headings.md now says so.
- GroupOpener.open is new. GridOpener.compareGroup and PhotoActions.viewGroup would otherwise repeat each other. 6-grid-hooks.md has it.
- PhotoToolbar takes the photo itself, for its mark and whether it is a favourite. 8-views.md has it.
- KeyNames puts digits last on a line of the shortcuts pane, since an object lists its number keys first. 5-controls.md now says so.
- The pane lists N only for a group, and Enter with one photo open only when that photo is in a group. 5-controls.md now gives both as examples.
- The spec said that side-by-side tests cover the count of cells in a row. None did, so compare-view.test.tsx gained one. 04-returning.md now says so.
- album-grid-props.ts in src/testUtils is new, since seven test files give AlbumGrid the same props. The tests' index has it.

## Checked In Chrome

Headless, with made-up photos and a stand-in server that answers in place of Immich:

- Closing a group far down 40,000 photos: the first frame was already in place, whether the group was opened on screen or reached with "Next group", and with photos above deleted.
- Enter opened a view after a click on each kind of button. On a button reached by Tab, it pressed that button.
- In a window 420px high, the console scrolled by itself with its message in sight.
- All 35 month headings, and every photo drawn near them, were within half a pixel of where they belong, at widths of 900, 1400 and 1900px.
- With months on, in 40,000 photos, the next paint came within 19 ms of moving, 27 ms of picking and 9 ms of selecting.
- Changing a favourite while zoomed in kept the zoom and loaded no picture again, with one photo and side by side.
- When Immich refuses a favourite, the message takes a line above the photos, so they are drawn a little smaller.

## Findings Cleared

- @typescript-eslint/no-unused-vars, LastMove import in a session test: removed
- max-lines-per-function, useAlbumGrid (src/page/hooks/grid/use-album-grid.ts): moved the ports of the list, the click handlers and the return place to functions of their own
- max-lines-per-function, useScreen (src/page/hooks/use-screen.ts): moved the grid's place to useGridPlace
- max-lines-per-function, usePhotoList (src/page/hooks/use-photo-list.ts): moved the effect to useFocusOnChange
- max-lines-per-function, PhotoActions.buildShortcuts (src/page/hooks/photo/photo-actions.ts): moved the marks to PhotoActions.buildMarkShortcuts
- tests/max-lines-per-function, renderTile (src/page/views/side-by-side/tests/photo-tile.test.tsx): passes its props as one object
- max-lines, album-grid.test.tsx: moved the case on the shortcuts pane to grid-viewing.test.tsx
- @typescript-eslint/naming-convention, ShortcutsPane and useAlbumGrid: pass the object whole, not a function taken out of it
- fallow duplication, GridOpener and PhotoActions: moved opening a group to GroupOpener.open
- coverage gate, SelectionComparison.openNext: tested directly
- coverage gate, countToNextRow (src/page/hooks/use-photo-list.ts): tested in compare-view.test.tsx
