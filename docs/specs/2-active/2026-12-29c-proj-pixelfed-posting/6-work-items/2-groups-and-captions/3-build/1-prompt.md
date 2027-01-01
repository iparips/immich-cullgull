---
created: 2026-12-29
updated: 2027-01-01
---

# Build Prompt

Paste the block into a fresh session at the root of the worktree on the branch groups-and-captions, to build the design.

```text
Build the work item in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/2-groups-and-captions. The Posts page shows each group of photos sharing a tag such as cullgull/2026-12/lisbon-trams as it will be sent, and saves its caption and alt text.

Read in order: AGENTS.md, then in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting: 2-requirements/1-requirements.md, 4-architecture/2-pixelfed-facts.md and 5-shared-data.md. Then the work item's index.md, 1-requirements, and in 2-design: 1-design.md, 2-photos-and-text.md, 3-tasks-and-docs.md, 4-decisions.md and 7-pages.md. Before each commit, read the files in interfaces and unit-tests that cover it. Before commit 8, read wireframes/1-index.md.

Verify before trusting, as read on 1 January 2027:
- The line numbers in 3-tasks-and-docs.md.
- That the database is still at migration 1, so that this one is the second.
- That sharp writes only the camera details, by the test with a tagged picture.

After commit 8, open the page against a made-up Immich, as 3-tasks-and-docs.md describes, and compare it with the wireframes. The checks in 1-requirements/2-acceptance-criteria.md belong to the user.

Another session moves the culling grid from src/culling/page to src/shared in its own worktree. Stay out of the grid.

bun run build reformats src and rebuilds dist. Say so before the first run. Leave the user's running containers alone, and call no real Immich, Mistral or Pixelfed.

Load the sdd skill and run its Build workflow.
```
