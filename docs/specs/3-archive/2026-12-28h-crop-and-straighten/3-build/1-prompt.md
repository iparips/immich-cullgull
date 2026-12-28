---
created: 2026-12-28
updated: 2026-12-28
---

# Build Prompt

Paste the block into a fresh session at the root of a worktree on the branch crop-and-straighten to build the feature.

```text
Build the spec in docs/specs/3-archive/2026-12-28h-crop-and-straighten: cropping and levelling one open photo.

Read first, in order: index.md, 1-requirements/1-requirements.md, every file in 1-requirements/decisions, then in 2-design: 2-design.md, 3-saving.md, 4-in-the-album.md, 5-the-tool.md, 6-tasks.md, 7-decisions.md, interfaces/01-index.md and unit-tests/01-index.md.

Read before the step that needs it:
- Steps 1 and 2: interfaces/02, 04, 08 and 09, and unit-tests/04, 08 and 12.
- Step 3: interfaces/03, 05, 07 and 10, unit-tests/02, 03, 05, 07, 11, 13 and 14, and wireframes/1-index.md.
- Step 4: interfaces/06, and unit-tests/06, 09 and 10.

Repo conventions are in AGENTS.md. This checkout is a git worktree on the branch crop-and-straighten, as the user asked: work here and commit here. Another session builds 2026-12-28i-thumbnail-size in a worktree of its own, so leave that spec and the other checkouts alone.

Verify before trusting, all read at commit dd7a95b:
- The line numbers in 2-design/8-references.md.
- useScreen, useMissingView, useLastView, useGridPlace and AlbumScreen, which the swapping of a photo rests on.
- The construction sites of SessionContents, Photo, ApiServices, SessionUndoer and ImmichError.
- That the user guide and the README still have the places 6-tasks.md puts its text.

Check in a real browser, with a fake server in the scratchpad that answers /api: that dragging, zooming and tilting feel natural, and that the finer grid helps to line up a horizon. The user's Immich holds their real library. Read from it only, stop only the servers you started, and leave the checks in 1-requirements/2-acceptance-criteria.md to the user.

When the gate passes and the handoff to review is written, push the branch and open a PR into main with gh, before starting the review session. Describe it per the sdd skill's PR description format, and say in it that the build review is still to come. Never push main or merge. Local main may be ahead of origin/main: the PR then lists those commits too, so name in its description which commits are this feature's.

Load the sdd skill and run its Build workflow.
```
