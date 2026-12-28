---
created: 2026-12-28
updated: 2026-12-28
---

# Crop and straighten one photo

## Status

Shipped 2026-12-28.

| Stage        | Reviewed   | Findings                  |
|--------------|------------|---------------------------|
| Requirements | 2026-12-28 | 9: 8 fixed, 1 parked (D5) |
| Design       | 2026-12-28 | 10: 10 fixed              |
| Build        | 2026-12-28 | 4: 3 fixed, 1 rejected    |

With one photo open, the user can crop it to a landscape or portrait shape and level its horizon, with a grid to line it up against.

- [1-requirements.md](1-requirements/1-requirements.md) - why, and what the user can do once it is built
- [decisions](1-requirements/decisions/1-index.md) - five settled decisions, and the assumptions
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand once it is built
- [3-review.md](1-requirements/3-review.md) - what the requirements review found and how each finding was settled
- [1-prompt.md](2-design/1-prompt.md) - started the design session, now spent
- [2-design.md](2-design/2-design.md) - what changes, and the flow of saving a crop
- [3-saving.md](2-design/3-saving.md) - the order of the steps of a save, what each failure leaves behind, and Undo
- [4-in-the-album.md](2-design/4-in-the-album.md) - how the cropped photo takes its place in the open album
- [5-the-tool.md](2-design/5-the-tool.md) - the frame, the rule against blank corners, the keys and every label
- [6-tasks.md](2-design/6-tasks.md) - the build order, log lines, dependencies and the text for the docs
- [7-decisions.md](2-design/7-decisions.md) - the design's assumptions
- [8-references.md](2-design/8-references.md) - every file the change touches, with its lines
- [9-review.md](2-design/9-review.md) - what the design review found and how each finding was settled
- [10-added-after-the-review.md](2-design/10-added-after-the-review.md) - dragging corners, tilting from outside the frame, black out, and changing an earlier crop
- [interfaces](2-design/interfaces/01-index.md) - every new and changed type
- [unit-tests](2-design/unit-tests/01-index.md) - the test plan
- [wireframes](2-design/wireframes/1-index.md) - the view of one photo, and the crop tool
- [1-prompt.md](3-build/1-prompt.md) - starts the build session
- [2-review-prompt.md](3-build/2-review-prompt.md) - starts the build's review session
- [3-handoff-to-review.md](3-build/3-handoff-to-review.md) - what the build did otherwise than the design, and the findings it cleared
- [4-review.md](3-build/4-review.md) - what the build review found and how each finding was settled
- [5-review-test-coverage.md](3-build/5-review-test-coverage.md) - which branches the tests reach, class by class
