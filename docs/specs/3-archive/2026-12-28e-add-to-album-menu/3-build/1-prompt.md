---
created: 2026-12-28
updated: 2026-12-28
---

# Build Prompt

Paste the block into a fresh session at the repo root to build the feature. It runs in a git worktree of its own, beside the checkout where weekly picks is being built.

```text
Build the spec in docs/specs/3-archive/2026-12-28e-add-to-album-menu: a right-click menu in the album grid that adds photos to an album, or to a new one.

Read first: index.md, everything in 1-requirements, then in 2-design: 2-design.md, 3-adding-photos.md, 5-tasks.md and 7-decisions.md. Read the rest just before the commit that needs it: 4-the-menu.md and the wireframes for the menu, 6-readme-text.md for the last two commits, and with each commit its files in interfaces and unit-tests.

Work in this checkout, a git worktree the user asked for, on its branch, add-to-album-menu, made from main. Repo conventions are in AGENTS.md.

Another session is building weekly picks, 2026-12-28d-screenshot-picks, at the same time on the branch screenshot-picks, in the main checkout. Change nothing there. Both builds edit main.ts, api-routes.ts, page-server.ts, page-api.ts, album-view.tsx, album-grid-props.ts, styles.css, fakes.ts, their tests and the README. Keep your edits to those files small, and beside what is there.

Verify before trusting:
- The design matches the code. It was written against 2c16c43 of the grid console's branch, before month headings and favourites, and the console has since merged. Correct the design where paths, line numbers or signatures have moved.
- Every test that renders AlbumGrid still spreads albumGridProps.
- buildRoutes in src/main.ts still has room, as 5-tasks.md says.
- Whether weekly picks has merged into main. If it has by the time you finish, merge main into this branch, resolve the conflicts, then run the gate and the Chrome checks again. If it has not, say in the handoff that whichever branch merges second does this.

Before finishing, check in headless Chrome what 5-tasks.md lists. Use made-up photos and a stand-in for Immich, never the user's library.

Use bunx vitest run while working, and run the gate, bun run verify, once each commit is ready. It builds this worktree's own page. Port 2285 may be in use by the user's page or the other session: leave whatever is running there alone, and use another port for your checks.

Load the sdd skill and run its Build workflow, which owns the guidelines, the commits, fixing a wrong spec, and the handover to the review session.
```
