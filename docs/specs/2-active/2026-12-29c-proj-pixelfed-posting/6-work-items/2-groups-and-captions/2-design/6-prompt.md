---
created: 2027-01-01
updated: 2027-01-01
---

# Design Prompt

Paste the block into a fresh session at the root of a worktree on the branch groups-and-captions. The design was written on 29 December 2026, and this brought it up to date. Spent on 1 January 2027.

```text
Review the requirements, then revise the design, of the work item in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/2-groups-and-captions. Write no production code, and change nothing under src.

Read in order: AGENTS.md, then in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting: index.md, everything in 2-requirements but the reviews, 3-wireframes/1-index.md, everything in 4-architecture but its review, and 5-delivery-plan/1-delivery-plan.md. Then the work item's index.md, 1-requirements and 2-design. The user has agreed to the project's sections, so the work item follows them.

The Posts page shows each group of photos sharing a tag such as cullgull/2026-12/lisbon-trams as it will be sent, and saves its caption and alt text.

Load the sdd skill. First run its Review Requirements, which these never had. Once they are ready, run its Write Design workflow to revise the design that is there, rather than start again. The list in index.md says what has changed since it was written. Take the list out once each point is in the design, and rewrite 3-build/1-prompt.md, which tells a builder to stop while the list is there.

Verify before trusting, as read on 1 January 2027:
- That Connecting Pixelfed is built, and that its classes have the signatures this design extends.
- AssetSearcher.findPhotos, at the lines 2-design/3-tasks-and-docs.md names.
- That the database is at migration 1, so that this one is the second.

What shapes the design most: later features build on groups. 4-architecture/5-shared-data.md says what it keeps, and that the tag pattern moves to settings later. Keep the pattern in one place. Publishing, Queue and schedule and Suggested text will add buttons to a group's page, so leave room for them, and build none of them.

Plan the tests against those in src/posting and its testUtils.

Another session works on shared-grid in its own worktree, moving the culling grid from src/culling/page to src/shared. Stay out of the grid. Commit a change to one of the project's sections on its own, and tell the user.

The repo is public, so write in no detail of a real setup. Call no real Immich, Mistral or Pixelfed, and leave the user's running containers alone. Do not run bun run build, which reformats src: run single tests with bunx vitest instead.

Where the spec is wrong, fix it and say so, rather than design around it.
```
