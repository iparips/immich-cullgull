---
created: 2026-12-28
updated: 2026-12-28
---

# Build Prompt

Paste the block into a fresh session at the repo root to build the feature. Start it only once no other session is working in this checkout.

```text
Build the spec in docs/specs/3-archive/2026-12-27f-scrolling-long-grids: the album grid draws only the rows near the screen, so that it stays quick with tens of thousands of photos.

Read first: index.md, 1-requirements/1-requirements.md and 2-decisions.md, then in 2-design: 2-design.md, 5-tasks.md and 6-decisions.md. Read 3-interfaces.md, 4-changed-files.md and the unit-tests folder just before the commit that needs them.

Stay on the branch scrolling-long-grids. Repo conventions are in AGENTS.md.

Verify before trusting:
- The working tree is clean, and the line numbers, those of 959e906, still point at the code named.
- AlbumGrid is the only place that renders PhotoCells, and AlbumCell the only user of useScrollIntoView.
- The grid tests the plan leaves alone still pass without the layout stub.

After step 2, check in headless Chrome what happy-dom cannot: the speeds in 5-tasks.md, no gaps while scrolling fast, and the focused photo in view after a resize, on going back, and after a new year or order. Use made-up photos and a stand-in server, never the user's library.

The gate, bun run verify, reformats files and rebuilds the page the user may have open. Use bunx vitest run while working, and run the gate once each commit is ready.

Load the sdd skill and run its Build workflow, which owns the guidelines, the commits, fixing a wrong spec, and the handover to the review session.
```
