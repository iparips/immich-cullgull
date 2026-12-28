---
created: 2026-12-27
updated: 2026-12-27
---

# Design Prompt

Paste the block into a fresh session at the repo root to write the design.

```text
Write the design for the spec in docs/specs/3-archive/2026-12-27d-view-addresses. This is design only: write no production code and change nothing outside the spec folder.

Read in order: index.md, 1-requirements/1-requirements.md, every file in 1-requirements/decisions starting with 1-index.md, 1-requirements/2-acceptance-criteria.md, then 1-requirements/3-review.md. All eight decisions are settled: implement them, do not reopen them.

The change: each view of the culling page gets its own address, the browser's back and forward buttons work as on any website, and groups are kept in the browser so that a refresh loses none.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. Stay on the branch album-culling-page: main does not have the page yet. Repo conventions are in AGENTS.md. Drop any design-format.md section with no content here, rather than inventing some.

Verify before trusting, all read on 2026-12-27:
- useScreen in src/page/hooks/use-screen.ts decides the view, and nothing in src uses browser history or local storage.
- AlbumScreen keys CompareView by the number of groups left, which stops telling groups apart once one can be left unfinished.
- The server answers 404 for any path that is neither a file nor under /api, and dist/index.html loads its script and styles by relative path.
- history and localStorage work in the test environment, happy-dom.
- The browser keeps history.state across a reload, which is where a comparison's photos are assumed to go. Nobody has tried it here.

The decision with teeth is D2, keeping groups, together with D1 and D8. Groups are found by their place in a list today, and that place shifts as others finish. The design must give each group an identity its address can hold, and say when stored groups are written, read, and dropped.

It must also say how the address becomes the one source of what shows, without reading the album again on each move. Groups, unsaved picks and "Undo delete" have to survive moving between views.

Secondary: the "Delete group" button of D6. "Delete" on every other button means trashing photos, so make plain on the button or beside it that the photos stay.

Plan the unit tests against src/page/views/tests/album-view.test.tsx, src/page/views/grid/tests/grid-viewing.test.tsx, src/culling/tests/cull-state.test.ts and src/server/tests/static-files.test.ts.

To check something, run bunx vitest run. Do not run bun run verify: it reformats files and rebuilds the page the user may have open.

The user's Immich is live and holds their real photo library. Read from it only. This repo is meant to be public, so write no album name, photo or path from the user's setup.

If the spec is wrong, report it and fix the spec rather than designing around it.
```
