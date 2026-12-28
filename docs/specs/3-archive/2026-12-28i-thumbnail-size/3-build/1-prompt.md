---
created: 2026-12-28
updated: 2026-12-28
---

# Build Prompt

Paste the block into a fresh session at the root of a worktree on the branch thumbnail-size to build the feature.

```text
Build the spec in docs/specs/3-archive/2026-12-28i-thumbnail-size: a slider that enlarges the album grid's thumbnails.

Read first, in order: index.md, 1-requirements/1-requirements.md, 1-requirements/2-decisions.md, then in 2-design: 1-design.md, 5-how-it-works.md, 2-interfaces.md, 4-decisions.md and unit-tests/1-index.md.

Read before the step that needs it:
- Step 1: unit-tests/3-changed-code.md.
- Step 2: 3-styles-and-user-guide.md, wireframes/1-index.md and unit-tests/2-new-code.md.

Repo conventions are in AGENTS.md. This checkout is a git worktree on the branch thumbnail-size, as the user asked: work here and commit here. Another session builds 2026-12-28h-crop-and-straighten in a worktree of its own, so leave that spec and the other checkouts alone.

Verify before trusting, all read at commit dd7a95b:
- The line numbers in the References of 2-design/1-design.md.
- That GridScreen.measure still reads the columns off the list, and that nothing else uses the constants that go from GridRows.
- That useShortcuts still ignores keys pressed in any input.

Check in a real browser that a drag feels smooth and keeps the place in the grid. The user's Immich, which .env names, holds their real library: read from it only, and mark, archive or delete nothing. The other build may be running the page's server on the same port, so stop only what you started. Leave 1-requirements/3-acceptance-criteria.md to the user.

When the gate passes and the handoff to review is written, push the branch and open a PR into main with gh, before starting the review session. Describe it per the sdd skill's PR description format, and say in it that the build review is still to come. Never push main or merge. Local main may be ahead of origin/main: the PR then lists those commits too, so name in its description which commits are this feature's.

Load the sdd skill and run its Build workflow.
```
