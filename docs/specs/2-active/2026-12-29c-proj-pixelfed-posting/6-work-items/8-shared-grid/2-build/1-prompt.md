---
created: 2027-01-01
updated: 2027-01-01
---

# Build Prompt

Paste the block into a fresh session at the root of the worktree on the branch shared-grid.

```text
Build the work item in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/8-shared-grid. The culling grid, its selection, its right-click menu and "Thumbnail size" move from src/culling to src/shared, and nothing changes for the user.

Read in order: AGENTS.md, then the work item's index.md, and in its 1-design folder 2-design.md, 5-tasks.md, 6-decisions.md and unit-tests/1-index.md. Before commits 2 to 5, read 3-interfaces.md, 4-interfaces-grid-and-menu.md and the other files in unit-tests.

It has no requirements stage, so its stage folders are 1-design and 2-build. Write the build's files in 2-build, where the sdd skill says 3-build.

Repo conventions are in AGENTS.md. Stay on the branch shared-grid. The repo is public, so write in no detail of a real setup.

Verify before trusting:
- The line numbers in 5-tasks.md and 2-design.md, read at commit b4f9669.
- That nobody has changed the culling page on main since then.
- Every use of what changes, as 4-interfaces-grid-and-menu.md lists them, by typecheck.

After commit 6, look at the page as 5-tasks.md describes under Trying It.

Another session works on groups-and-captions in its own worktree, in src/posting and src/shared/immich. Stay out of both. Commit a change to one of the project's sections on its own, and tell the user.

bun run build reformats src and rebuilds dist. Say so before the first run. Leave the user's running containers alone, and call no real Immich.

Load the sdd skill and run its Build workflow.
```
