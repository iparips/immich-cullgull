---
created: 2026-12-28
updated: 2026-12-28
---

# Design Prompt

Paste the block into a fresh session at the repo root to write the design.

```text
Write the design for the spec in docs/specs/3-archive/2026-12-28d-screenshot-picks. This is design only: write no production code and change nothing outside the spec folder.

Read in order: index.md, then in 1-requirements: 1-requirements.md, the decisions folder, 3-acceptance-criteria.md and 4-review.md. D1 to D3 are settled: implement them, do not reopen them.

The change: the user selects screenshots in the grid, a model hosted by Mistral reads them, and a new screen shows a markdown list. One button copies the list and archives the screenshots that gave a pick.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. Stay on main: the user asked for the design there. Another session is writing a different spec in this checkout, so commit this spec's folder alone, and do not start the build session while another session is working here. Repo conventions are in AGENTS.md. Drop any design-format.md section with no content here, rather than inventing some.

Verify before trusting, all read on 2026-12-28:
- useCopy (page hooks) does not tell its caller whether the copy worked.
- The grid's selection is local state in use-photo-selection.ts, so it is lost when another screen replaces the grid.
- The undo button is in the album view's header. The grid console spec moves it into the grid, and may be built first.
- Mistral's docs list deepseek-v4-1-flash-1017 as a public preview that takes images, 20 MB each at most.

The decision with teeth is how the model's answer maps back to the screenshots. The page must know which ones gave a pick, since only those are archived, and several can share one. The design must say what the server asks the model for, how it checks the answer, and what happens when the answer is malformed or names an unknown screenshot.

Also settle which image size to send so that small text stays readable, and how many screenshots go in one request.

Secondary: the README text, and naming the model in .env.

Plan the unit tests against the tests folders in src/server, src/server/routes, src/page/views and src/page/hooks. Tests never call a real Mistral or Immich.

To check something, run bunx vitest run. Do not run bun run verify: it reformats files and rebuilds the page the user may have open. Commit nothing private: no real screenshot, key or note.

If the spec is wrong, report it and fix the spec rather than designing around it.
```
