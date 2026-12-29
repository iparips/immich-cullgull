---
created: 2026-12-29
updated: 2026-12-29
---

# Design Prompt

Paste the block into a fresh session at the repo root to write the design.

```text
Write the design for the spec in docs/specs/3-archive/2026-12-29-code-separation. This is design only: write no production code and change nothing outside the spec folder.

Read in order: index.md, then 1-requirements.md, 2-decisions.md, 3-acceptance-criteria.md and 4-review.md in 1-requirements. D1 and D2 are settled: implement them, do not reopen them.

The change: src splits into culling and shared, with src/posting reserved, and the build refuses imports that cross the wrong way. Nothing changes for the user.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. Stay on the branch code-separation. Repo conventions are in AGENTS.md. Drop any design-format.md section with no content here, rather than inventing some: Behaviour Change Table, Behaviour Sequence Diagram and Logging are the likely ones.

Verify before trusting, all read on 2026-12-29:
- 203 test files hold 1906 passing tests, and fallow architecture reports nothing.
- src/immich imports only src/wire and src/concurrency. src/mistral imports only src/wire.
- src/page never imports src/immich, src/mistral, src/levelling or src/server.
- src/main.ts finds dist and state through its own location, and Bun bundles src/page/index.html into dist.
- ESLint's package rule, Fallow's entry, test-files.mjs, package.json and vite.config.mts each name a path under src.

The decision with teeth is D1, splitting the mixed code now. The design must place every file of src/immich, src/wire, src/server and src/testUtils, and give the split classes their names and interfaces. It must also say how ESLint's package rule works one folder deeper, without letting any import through that it refuses today.

Settle the three assumptions in 2-decisions.md first, by trial in a throwaway copy outside the repo. The import rules rest on them.

Secondary: the build order. Each commit must pass the build, and file moves go in separate commits from class splits, so git shows the moves as renames.

Plan the unit tests against the tests folders beside the classes that split: src/immich/tests, src/immich/albums/tests and src/server/tests. Every existing test case must survive.

To check something, run bunx vitest run. Do not run bun run build or verify in the repo: they reformat files and rebuild the page the user may have open.

If the spec is wrong, report it and fix the spec rather than designing around it.
```
