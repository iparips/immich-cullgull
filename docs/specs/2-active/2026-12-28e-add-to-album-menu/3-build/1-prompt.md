---
created: 2026-12-28
updated: 2026-12-28
---

# Build Prompt

Paste the block into a fresh session at the repo root to build the feature. Start it only once the grid console is merged into main, and no other session is working in this checkout.

```text
Build the spec in docs/specs/2-active/2026-12-28e-add-to-album-menu: a right-click menu in the album grid that adds photos to an album, or to a new one.

Read first: index.md, everything in 1-requirements, then in 2-design: 2-design.md, 3-adding-photos.md, 5-tasks.md and 7-decisions.md. Read the rest just before the commit that needs it: 4-the-menu.md and the wireframes for the menu, 6-readme-text.md for the last two commits, and with each commit its files in interfaces and unit-tests.

Work on a new branch, add-to-album-menu, made from main. Repo conventions are in AGENTS.md.

Verify before trusting:
- The grid console is merged into main. If it is not, stop and say so.
- The design matches the merged code. It was written against 2c16c43, before month headings and favourites. Correct the design where paths, line numbers or signatures have moved.
- Every test that renders AlbumGrid still spreads albumGridProps.
- buildRoutes in src/main.ts still has room, as 5-tasks.md says.
- Whether weekly picks, 2026-12-28d-screenshot-picks, has been built. It adds services, routes and a log line in the same places.

Before finishing, check in headless Chrome what 5-tasks.md lists. Use made-up photos and a stand-in for Immich, never the user's library.

The gate, bun run verify, reformats files and rebuilds the page the user may have open. Use bunx vitest run while working, and run the gate once each commit is ready.

Load the sdd skill and run its Build workflow, which owns the guidelines, the commits, fixing a wrong spec, and the handover to the review session.
```
