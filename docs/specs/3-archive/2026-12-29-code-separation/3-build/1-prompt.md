---
created: 2026-12-29
updated: 2026-12-29
---

# Build Prompt

Paste the block into a fresh session at the repo root to build the design.

```text
Build the spec in docs/specs/3-archive/2026-12-29-code-separation. src splits into culling and shared, and the build refuses imports that cross the wrong way.

Read in order: index.md, then 1-requirements/1-requirements.md, 2-design/2-design.md, 4-interfaces.md, 6-tasks.md and unit-tests/1-index.md. Before commits 1 to 3, read the rest of unit-tests. Before commit 4, read 3-placement.md and 5-import-rules.md.

Repo conventions are in AGENTS.md. Stay on the branch code-separation.

Verify before trusting:
- The line numbers in 2-design.md and 4-interfaces.md, read at commit 65d7135.
- Every construction site in 4-interfaces.md, by typecheck after each split.
- The ESLint rule after the move: plant an import of src/shared/mistral/json-text.ts by path in src/shared/testUtils/fake-immich.ts, see lint refuse it, and undo it. The rule's final ignores setting was only tried on part of the tree.

No test starts the real server from src/main.ts. After the move, check that it starts, serves the page at / and at an /album/ address, and still reads the state folder. Do not trash, archive or change any photo: those checks belong to the user, in 1-requirements/3-acceptance-criteria.md.

bun run build reformats src and rebuilds dist, which the user may have open. Say so before the first run.

Load the sdd skill and run its Build workflow.
```
