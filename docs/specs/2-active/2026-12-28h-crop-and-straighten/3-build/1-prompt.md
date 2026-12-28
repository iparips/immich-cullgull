---
created: 2026-12-28
updated: 2026-12-28
---

# Build Prompt

Paste the block into a fresh session at the repo root to build the feature. Wait until no other session is building in this checkout. The view addresses build, which this one rests on, was reviewed on 2026-12-28.

```text
Build the spec in docs/specs/2-active/2026-12-28h-crop-and-straighten: cropping and levelling one open photo.

First check that git status shows no changes under src, since another spec, 2026-12-28i-thumbnail-size, may be building in this checkout. If it does, stop and say so.

Read first, in order: index.md, 1-requirements/1-requirements.md, every file in 1-requirements/decisions, then in 2-design: 2-design.md, 3-saving.md, 4-in-the-album.md, 5-the-tool.md, 6-tasks.md, 7-decisions.md, interfaces/01-index.md and unit-tests/01-index.md.

Read before the step that needs it:
- Steps 1 and 2: interfaces/02, 04, 08 and 09, and unit-tests/04, 08 and 12.
- Step 3: interfaces/03, 05, 07 and 10, unit-tests/02, 03, 05, 07, 11, 13 and 14, and wireframes/1-index.md.
- Step 4: interfaces/06, and unit-tests/06, 09 and 10.

Repo conventions are in AGENTS.md. Work on main, as the user asked: make no branch. Stage only your own files, since other sessions work in this checkout.

Verify before trusting, all read at commit aa0fde5:
- The line numbers in 2-design/8-references.md.
- useScreen, useMissingView, useLastView, useGridPlace and AlbumScreen, which the swapping of a photo rests on.
- The construction sites of SessionContents, Photo, ApiServices, SessionUndoer and ImmichError.
- That the user guide and the README still have the places 6-tasks.md puts its text.

Check in a real browser, with a fake server in the scratchpad that answers /api: that dragging, zooming and tilting feel natural, and that the finer grid helps to line up a horizon. The user's Immich holds their real library. Read from it only, and leave the checks in 1-requirements/2-acceptance-criteria.md to the user.

Load the sdd skill and run its Build workflow.
```
