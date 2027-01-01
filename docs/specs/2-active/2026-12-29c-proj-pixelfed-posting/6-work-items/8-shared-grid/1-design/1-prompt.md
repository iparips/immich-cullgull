---
created: 2027-01-01
updated: 2027-01-01
---

# Design Prompt

Paste the block into a fresh session at the root of a worktree on the branch shared-grid.

```text
Design the work item in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/8-shared-grid. Design only: write no production code, and change nothing under src.

Read in order: AGENTS.md, then in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting: index.md, 2-requirements/1-requirements.md, 4-architecture/4-components.md, 5-delivery-plan/1-delivery-plan.md, the work item's index.md, and 6-work-items/5-ungrouped/1-requirements/1-requirements.md, which is what the moved code is for. The user has agreed to the project's sections, so the design follows them.

The culling grid, its selection, its right-click menu and "Thumbnail size" move from src/culling to src/shared, so that the Ungrouped page can use them. Nothing changes for the user.

Load the sdd skill and run its Write Design workflow, in the work item's 1-design folder. This is enabling work, so it has no requirements stage: its index.md says when it is done. Leave out the sections of design-format.md that describe a change in behaviour. There are no wireframes, since no screen changes.

Verify before trusting, as read on 1 January 2027:
- Which files hold the grid: mostly src/culling/page/hooks/grid, hooks/shortcuts and views/grid. The selection changed on 31 December, when Shift and the arrows came to extend it.
- That the build refuses an import from src/shared into src/culling, by the zones in .fallowrc.jsonc.

What shapes the design most: src/shared may hold no culling rule. Draw the line between what every grid does and what only culling does, such as picks, culls, groups to compare and the menu's entries. Say how culling passes its part in. Move what Ungrouped needs, and leave the rest.

Plan the tests against those that exist beside the code that moves. They should change only in what they import. Name each that has to change more, and why.

Another session works on groups-and-captions in its own worktree, in src/posting and src/shared/immich. Stay out of both. Commit a change to one of the project's sections on its own, and tell the user.

The repo is public, so write in no detail of a real setup. Leave the user's running containers alone. Do not run bun run build, which reformats src: run single tests with bunx vitest instead.

Where the spec is wrong, fix it and say so, rather than design around it.
```
