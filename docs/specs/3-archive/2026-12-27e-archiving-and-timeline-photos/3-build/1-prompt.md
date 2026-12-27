---
created: 2026-12-27
updated: 2026-12-27
---

# Build Prompt

Paste the block into a fresh session at the repo root to build the feature. Start it only once no other session is working in this checkout.

```text
Build the spec in docs/specs/3-archive/2026-12-27e-archiving-and-timeline-photos: Archive becomes a mark, one button finishes a group, and one undo takes back the last action.

Read first: index.md, 1-requirements/1-requirements.md, the files in 1-requirements/decisions, then in 2-design: 2-design.md, 3-finishing-a-group.md, 4-tasks.md, 7-decisions.md and interfaces/1-index.md. Read the other interfaces files, unit-tests and 5-readme.md just before the commit that needs them.

Stay on the branch album-culling-page. Repo conventions are in AGENTS.md.

Verify before trusting:
- The working tree is clean. Line numbers in the design are those of 68ea140, and 4-tasks.md says what cd109ac changed after it.
- Every reader of isTrashing and archivedIds is covered. Grep for both.
- CullSessionFactory.buildChanges and buildRoutes in src/main.ts still leave no room under ESLint's 20 lines.

The user's Immich is live and holds their real photo library. Read from it only: archive, tag, trash and restore nothing there. The bulk archive call has never been run, and trying it is the user's own check, in 1-requirements/2-acceptance-criteria.md. This repo is public, so write no library size, album name, photo, address or path from the user's setup.

The gate, bun run verify, reformats files and rebuilds the page the user may have open. Use bunx vitest run while working, and run the gate once each commit is ready.

Load the sdd skill and run its Build workflow, which owns the guidelines, the commits, fixing a wrong spec, and the handover to the review session.
```
