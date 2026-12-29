---
created: 2026-12-29
updated: 2026-12-29
---

# Build Prompt

Paste the block into a fresh session at the repo root to build the design.

```text
Build the spec in docs/specs/2-active/2026-12-29b-docker-container. Docker Compose runs Cullgull in the background, and also serves it at http://cullgull.localhost.

Read in order: index.md, then 1-requirements/1-requirements.md, 2-design/2-design.md, 3-interfaces.md, 6-unit-tests.md, 7-decisions.md and 8-tasks.md. Before commit 2, read 4-container-files.md. Before commit 3, read 5-docs-text.md.

Repo conventions are in AGENTS.md. Stay on the branch docker-container.

Verify before trusting:
- The line numbers in 2-design.md and 3-interfaces.md, read at commit e09179c.
- The five places that construct RequestGuard, by typecheck.
- The stop time, the crash restart and the saved state. The design's review did not repeat those trials.

After commit 2, run the container as 8-tasks.md describes, in a copy outside the repo with names and ports of its own. Leave the user's containers and their bun start alone. The checks in 1-requirements/3-acceptance-criteria.md belong to the user.

bun run build reformats src and rebuilds dist, which the user may have open. Say so before the first run.

Load the sdd skill and run its Build workflow.
```
