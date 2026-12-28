---
created: 2026-12-28
updated: 2026-12-28
---

# Build Order

## The Commits

Each leaves the tests green, and brings its own callers, since fallow fails code that nothing uses.

1. Move files, and rename nothing but paths. Into src/page/session/albums go added-albums.ts, session-album-adder.ts and album-add-report.ts. Into src/page/session/undo go undo-history.ts and session-undoer.ts from the moves folder. Their tests go along.
2. Split and rename, with no change to what the page does. PhotoAddition becomes PhotoAnswer. PhotoAnswers leaves AlbumAdder, PhotoRefusals leaves AlbumAddReport, and PhotoMoveUndoer leaves SessionUndoer. UndoBlocker takes the rule that UndoButton and SessionUndoer both hold, for moves and culls.
3. Read other albums with their IDs. AlbumReader.readOtherAlbums, the wire model, PageApi, AlbumChange in place of AddedAlbums, the session's otherAlbums, and every view that names albums. The page looks the same.
4. List the albums on the card. AlbumSorter.sortByName, CardLines, TextMeasurer, useCardRoom, CardAlbums and the card's styles, with the README's text for cards.
5. Move the logging of answers from PageServer to AnswerLogger (new), and change nothing else.
6. Take photos out and put them back on the server. AlbumWriter.removePhotos, AlbumRemover, AlbumRemovalRoutes, AnswerLogger's log lines and main.ts.
7. Take photos out from the menu. PageApi.removeFromAlbum, changingAlbums, hasOtherAlbumsFailed, AlbumChangeBlocker, SessionAlbumRemover.remove, AlbumRemovalReport.describeRemoval, AlbumTicks, useAlbumTicks, TickedAlbums, the focus in useModal and the menu's styles. Ticking again is not there yet, so an unticked row waits. The README's text goes here, in its form for this commit.
8. Put photos back, by ticking and by undo. PageApi.putBackInAlbum, SessionAlbumRemover.putBack, AlbumRemovalReport.describePutBack, AlbumRemoval, UndoHistory.dropRemoved, the change to UndoHistory.dropFrom, SessionUndoer, and UndoShortcut (new), which holds the label of Z for its four places. The rest of the README's text goes here.

The label of Z becomes "Undo the last cull, delete, archive or removal".

## Limits To Keep To

- A package holds ten files. After commit 1, src/page/session holds seven, its moves folder seven, albums three and undo two. After commit 8, albums holds eight and undo four.
- buildRoutes in src/main.ts has all of its 20 lines, so the new service comes from buildAlbumAddServices. The file has 118 of its 120 lines.
- src/server/page-server.ts has 120 lines with the new log lines and PageServer.answer is too complex, so commit 5 splits it.
- GridActions.buildShortcuts has 20 lines, and the longer label of Z would wrap to a 21st, so UndoShortcut.build makes the shortcut.
- src/page/views/tests holds ten files, so taking-photos-out.test.tsx goes with the menu's tests.
- CullSessionFactory.buildChanges has 18 of its 20 lines, so commit 7 brings CullSessionFactory.buildAlbumChanges.
- The gate fails on any function that no test runs, and on a file with under 80% of its lines covered.
- A function or constructor takes four parameters at most. SessionAlbumRemover and SessionUndoer both have four.
- A hook is defined in a .ts file, never in a .tsx one.
- src/page/views/grid/album-menu/album-menu.tsx may hold 60 lines in one component.

## To Check While Building

happy-dom does no layout. Check these in headless Chrome, with made-up photos and a stand-in for Immich:

- Cards 190, 215 and 260 pixels wide, with one, two and eight other albums, and with one, two and three kinds of label. The lines match [what was measured](3-the-card.md#what-was-measured), every card is 304 pixels high, and no name beside "Also in:" is cut.
- A long grid scrolls as smoothly as before the change, with eight albums on every card.
- The menu opens with the focus in the search bar. Tab reaches the rows, and Space unticks one and leaves the focus on it.
- Near each corner of the window, and in a window 300 pixels high, the whole menu is on screen with ten ticked albums, and every control can be scrolled to.
- With a stand-in that waits two seconds: untick two albums, then close the menu. Both leave the cards, both messages show in the console, and the undo button reads the second.
- With the same stand-in: untick the open album. P and X mark nothing until the photos have left.

Taking photos out of a real album needs the user's key, so it is left to the [acceptance criteria](../1-requirements/2-acceptance-criteria.md).
