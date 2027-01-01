---
created: 2027-01-02
updated: 2027-01-02
---

# Build Prompt

Paste the block into a fresh session at the root of the worktree on the branch ungrouped, to build the design.

```text
Build the work item in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/5-ungrouped. The Posts page shows the album's photos that are in no group, and makes groups of them by tagging them in Immich.

Read in order: AGENTS.md, then in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting: 2-requirements/1-requirements.md and 4-architecture/5-shared-data.md. Then the work item's index.md, 1-requirements, and in 2-design: 2-design.md, 3-tagging.md, 4-pages.md, 5-tasks-and-docs.md and 6-decisions.md. Before each commit, read the files in interfaces and unit-tests that cover it. Before commit 7, read wireframes/1-index.md.

Verify before trusting, as read on 2 January 2027:
- The line numbers in 5-tasks-and-docs.md, read at commit 1568e17.
- That the database is still at migration 3, so that this one is the fourth.
- That culling still marks photos as before once TagRepository uses PhotoTagger: its tests pass unchanged.

After commit 9, try the page against a made-up Immich, as 5-tasks-and-docs.md describes, and compare it with the wireframes. The checks in 1-requirements/2-acceptance-criteria.md belong to the user.

Land nothing once the build starts: code and notes stay on ungrouped until the user merges them. Ungrouped merges before Publishing, which another session builds in its own worktree and which takes the fifth migration. Build nothing that depends on a published group.

bun run build reformats src and rebuilds dist. Say so before the first run. Leave the user's running containers alone, and call no real Immich, Mistral or Pixelfed. The repo is public, so write in no detail of a real setup.

Load the sdd skill and run its Build workflow.
```
