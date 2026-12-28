---
created: 2026-12-28
updated: 2026-12-28
---

# Build Prompt

Paste the block into a fresh session at the root of the worktree that has the branch grid-console checked out.

```text
Build the spec in docs/specs/3-archive/2026-12-28c-grid-console: the page's controls in clear sections, separate delete buttons that return to the group just closed, month headings in the album grid, and changing favourites.

Read first: index.md, everything in 1-requirements, then in 2-design: 2-design.md, 6-tasks.md, 8-decisions.md and wireframes/1-index.md. Read the rest just before the commit that needs it: 4-closing-a-group.md for part 1, 5-controls.md for part 2, 3-month-headings.md for part 3, interfaces/9-favourites.md for part 4, and with each the matching files in interfaces and unit-tests. 7-readme-text.md goes with every commit that changes behaviour.

Work on the branch grid-console, already checked out in this worktree. Stay in it: other sessions use the main checkout. Repo conventions are in AGENTS.md. The user asked for a pull request at the end, which the review session raises once its review is ready.

Verify before trusting:
- The working tree is clean, and the line numbers, those of 2d04855, still point at the code named.
- The view addresses spec in 2-active is still not built. If it is, bring this design up to date before starting, as 6-tasks.md says.
- GroupMover.moveOn changes the state before its first await.
- React draws the state changes of SessionPhotoMover.trashGroupUnpicked as one render, so that the grid first shows without the deleted photos.
- GridScreen.measure still needs its toolbar until the commit that adds the console.

After each part, check in headless Chrome what 6-tasks.md lists for it. Use made-up photos and a stand-in server, never the user's library.

The gate, bun run verify, reformats files and builds into this worktree's own dist folder, so it leaves the user's page alone. Use bunx vitest run while working, and run the gate once each commit is ready.

Load the sdd skill and run its Build workflow, which owns the guidelines, the commits, fixing a wrong spec, and the handover to the review session.
```
