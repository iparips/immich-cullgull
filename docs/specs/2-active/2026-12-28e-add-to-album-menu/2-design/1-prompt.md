---
created: 2026-12-28
updated: 2026-12-28
---

# Design Prompt

Paste the block into a fresh session at the repo root to write the design.

```text
Write the design for the spec in docs/specs/2-active/2026-12-28e-add-to-album-menu. This is design only: write no production code and change nothing outside the spec folder.

Read in order: index.md, then in 1-requirements: 1-requirements.md, the decisions folder, 3-acceptance-criteria.md and 4-review.md. D1 to D4 are settled, and D4 replaces the answer to D1: implement them, do not reopen them.

The change: right-clicking a photo or a selection in the album grid opens a menu that adds the photos to an album, or to a new one. The menu has a search bar, and the last album added to is at the top.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. Stay on main: the user asked for this spec there. Commit this spec's folder alone, and do not start the build session while another session is working in this checkout. Repo conventions are in AGENTS.md. Drop any design-format.md section with no content here, rather than inventing some.

Verify before trusting, all read on 2026-12-28:
- AlbumReader.listAlbums (Immich client) drops updatedAt and the user's role in each album.
- useShortcuts (page hooks) ignores every key typed in a field, Escape included.
- otherAlbumNames in the page's session is null until the names are read, and a read under way could replace a name added meanwhile.
- In Immich v4.0.1, adding to an album answers for each photo, with a reason for a refusal. Creating an album with photos drops the refused ones silently. This comes from its source, not a running server.
- The grid console spec, 2026-12-28c-grid-console, rebuilds the grid's controls and may be built first. Check whether it has been.

The decision with teeth is D4. The page must remember the last album it added to across restarts, and the state folder holds only lists of photo IDs so far. The design must say where that is stored, when it is written, and what shows when that album is gone, is the one open, or can no longer be added to.

Also settle how a new album is made, since that decides which permissions it needs and what the page can say about refused photos.

Secondary: the README text, and keeping the menu on screen near an edge.

Plan the unit tests against the tests folders in src/immich, src/server/routes, src/page-api, src/page/hooks and src/page/views/grid. Tests never call a real Immich.

To check something, run bunx vitest run. Do not run bun run verify: it reformats files and rebuilds the page the user may have open. Commit nothing private: no real album name, photo name or key.

If the spec is wrong, report it and fix the spec rather than designing around it.
```
