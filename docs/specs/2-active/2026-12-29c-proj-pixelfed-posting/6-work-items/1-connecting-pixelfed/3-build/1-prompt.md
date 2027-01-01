---
created: 2026-12-29
updated: 2026-12-29
---

# Build Prompt

Paste the block into a fresh session at the repo root to build the design.

```text
Build the sub-spec in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/1-connecting-pixelfed. The Posts page opens at http://posts.cullgull.localhost and connects a Pixelfed account.

Read in order: docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/index.md, its 2-requirements/1-requirements.md and 4-architecture/2-pixelfed-facts.md, then the sub-spec's index.md, 2-design/2-design.md, 3-sign-in.md, 5-tasks.md and 6-decisions.md. Before each commit, read the files in interfaces and unit-tests that cover it. Before commit 8, read wireframes/1-index.md and 4-container-and-docs.md.

Repo conventions are in AGENTS.md. Stay on the branch pixelfed-posting. The repo is public, so write in no detail of a real setup.

Verify before trusting:
- The line numbers in 5-tasks.md, read at commit 0cdc64a.
- The construction sites of RequestGuard, by typecheck.
- That bun:sqlite and node:sqlite both satisfy SqlDatabase, by typecheck.

After commit 8, run the container as 5-tasks.md describes, in a copy outside the repo with names and ports of its own. The checks in 1-requirements/2-acceptance-criteria.md belong to the user.

bun run build reformats src and rebuilds dist. Say so before the first run. Leave the user's running containers alone, and call no real Immich or Pixelfed.

Load the sdd skill and run its Build workflow.
```
