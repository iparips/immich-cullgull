---
created: 2026-12-28
updated: 2026-12-28
---

# Design Prompt

Starts the design in a fresh session.

```text
Write the design for the spec in docs/specs/3-archive/2026-12-28f-albums-in-menu. This is design only: write no production code and change nothing outside the spec folder.

Read in order: index.md, then in 1-requirements: 1-requirements.md, the decisions folder, 2-acceptance-criteria.md and 3-review.md. D1 to D6 are settled: implement them, do not reopen them.

The change: each card in the album grid lists the photo's other albums, one on each line. The right-click menu lists every album the photos are in, ticked. Unticking one takes them out at once, and the undo button puts them back.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. Stay on the branch albums-in-menu. Repo conventions are in AGENTS.md. Drop any design-format.md section with no content here, rather than inventing some.

Verify before trusting, all read on 2026-12-28:
- AlbumReader.readOtherAlbumNames (Immich client) keeps only names by photo. Taking photos out needs album IDs.
- A failed read leaves otherAlbumNames in the page's session null, the same as a read under way.
- UndoHistory (Culling Page) holds PhotoMove and CullStep only. Its findLast passes over culls already taken off.
- useModal (page hooks) stops keys while the menu is open, so Z does not undo until it closes.
- GridRows.CELL_HEIGHT (Culling Page) is 304, and allows for three rows of labels. How many lines that leaves for albums was worked out from the styles, not measured in a browser.
- In Immich v4.0.1, removing from an album answers for each photo, with not_found for one that had already left. Its source was read, not a running server.

The decision with teeth is D5 together with D4. Each untick is sent while the menu stays open, so removals, ticks and the read of the other albums can overlap. The design must say what the menu, the cards, the grid and the undo button show while a request is under way, and after it is refused.

Secondary: the README text.

Plan the unit tests against the tests folders in src/immich/albums, src/server/routes, src/server/album-adds, src/page/session, src/page/session/moves, src/page/hooks/grid and src/page/views, its grid folder included. Tests never call a real Immich.

To check something, run bunx vitest run. Do not run bun run verify: it reformats files and rebuilds the page the user may have open. Commit nothing private: no real album name, photo name or key.

If the spec is wrong, report it and fix the spec rather than designing around it.
```
