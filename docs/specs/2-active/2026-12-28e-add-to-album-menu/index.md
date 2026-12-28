---
created: 2026-12-28
updated: 2026-12-28
---

# Add photos to an album from a right-click menu

## Status

Active. Built on the branch add-to-album-menu, in a worktree beside the build of [weekly picks](../2026-12-28d-screenshot-picks/index.md).

| Stage        | Reviewed   | Findings                           |
|--------------|------------|------------------------------------|
| Requirements | 2026-12-28 | 8: 7 fixed, 1 parked (D4, settled) |
| Design       | 2026-12-28 | 11: 11 fixed                       |
| Build        | 2026-12-28 | 2: 2 fixed                         |

In the album grid, the user right-clicks a photo, or a selection of photos, and adds it to an album from a menu. The menu finds albums by name and can make a new one.

- [1-requirements.md](1-requirements/1-requirements.md) - why, and what the menu does
- [decisions](1-requirements/decisions/1-index.md) - four settled decisions, and the assumptions
- [3-acceptance-criteria.md](1-requirements/3-acceptance-criteria.md) - the checks to run by hand once it is built
- [4-review.md](1-requirements/4-review.md) - what the requirements review found and how each finding was settled
- [1-prompt.md](2-design/1-prompt.md) - started the design session, now spent
- [2-design.md](2-design/2-design.md) - what changes, the flow of an add, and the code it touches
- [3-adding-photos.md](2-design/3-adding-photos.md) - which albums are offered, the last album, making a new one, and refusals
- [4-the-menu.md](2-design/4-the-menu.md) - opening, closing, the keys, the layout, and the other specs this one meets
- [wireframes](2-design/wireframes/1-index.md) - what the menu looks like over the grid
- [interfaces](2-design/interfaces/1-index.md) - every new and changed type, and the server's log
- [unit-tests](2-design/unit-tests/1-index.md) - the test plan
- [5-tasks.md](2-design/5-tasks.md) - the build order, and what to check by hand while building
- [6-readme-text.md](2-design/6-readme-text.md) - the README's new text
- [7-decisions.md](2-design/7-decisions.md) - the assumptions. No decision is open
- [8-review.md](2-design/8-review.md) - what the design review found and how each finding was settled
- [1-prompt.md](3-build/1-prompt.md) - starts the build session
- [2-review-prompt.md](3-build/2-review-prompt.md) - starts the build's review session
- [3-handoff-to-review.md](3-build/3-handoff-to-review.md) - what the build did differently, and what it leaves for later
- [4-review.md](3-build/4-review.md) - what the build review found and how each finding was settled
- [review-test-coverage](3-build/review-test-coverage/1-index.md) - which branches of the changed code the tests cover, and the gaps
