---
created: 2026-12-28
updated: 2026-12-28
---

# Design Prompt

Paste the block into a fresh session at the repo root to write the design.

```text
Write the design for the spec in docs/specs/3-archive/2026-12-28h-crop-and-straighten. This is design only: write no production code and change nothing outside the spec folder.

Read in order: index.md, 1-requirements/1-requirements.md, every file in 1-requirements/decisions starting with 1-index.md, 1-requirements/2-acceptance-criteria.md, then 1-requirements/3-review.md. All five decisions are settled: implement them, do not reopen them.

The change: with one photo open, the user can crop it to a landscape or portrait shape and level its horizon against a grid. An untilted crop is an edit in Immich. A tilted one is a new photo, and the original is archived.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. Repo conventions are in AGENTS.md. Drop any design-format.md section with no content here, rather than inventing some.

Stay on main, as the user asked: make no branch. Another session is building docs/specs/3-archive/2026-12-27d-view-addresses in this same checkout. Never stash, switch branch or touch its files, and commit only this spec's folder, by path. Do not start the build's session while that build is unfinished: write the build prompt, commit it, and tell the user it is waiting.

Verify before trusting, all read on 2026-12-28:
- PhotoActions, PhotoToolbar and useScreen, since the view addresses build is changing how views open and close. Design against its spec as well as the code.
- Immich v4.0.1 answers a full-size request with its preview, without saying so, when it has no full-size picture. The design must say how the page's server can tell.
- react-easy-crop limits dragging to the box around a tilted photo, so blank corners are possible.
- sharp has never been run under Bun here. A trial belongs in the scratchpad, not in this repo.

The decision with teeth is D2 with D4: one save makes a photo, copies its details, then changes the original. The design must give the order of the steps, what is left behind when each one fails, and how Undo reverses them all.

It must also say how a new or edited photo takes its place in the open album, its groups and its marks without reading the album again, and how the page learns that Immich has redrawn an edited one.

Secondary: whether the crop tool has an address of its own.

Plan the unit tests against the existing ones in src/page/hooks/photo, src/page/views/photo, src/page/session/undo/tests and src/immich/tests.

To check something, run bunx vitest run on the files concerned. Do not run bun run verify: it reformats files and rebuilds the page.

The user's Immich is live and holds their real photo library. Read from it only. This repo is public, so write no album name, photo name or path from the user's setup.

If the spec is wrong, report it and fix the spec rather than designing around it.
```
