---
created: 2026-12-27
updated: 2026-12-27
---

# Cull an album by picking keepers

## Status

Shipped 2026-12-27.

| Stage        | Reviewed   | Findings                              |
|--------------|------------|---------------------------------------|
| Requirements | 2026-12-27 | 8: 7 fixed, 1 rejected                |
| Design       | 2026-12-27 | 11: 11 fixed                          |
| Build        | 2026-12-27 | 8: 8 fixed                            |

A local web page for comparing similar photos in an Immich album, picking the keepers and trashing the rest.

- [1-requirements.md](1-requirements/1-requirements.md) - why, what the page does, and the files to work from
- [decisions](1-requirements/decisions/1-index.md) - four settled decisions, and the assumptions
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand once the page is built
- [3-review.md](1-requirements/3-review.md) - what the requirements review found and how each finding was settled
- [prompt.md](2-design/1-prompt.md) - started the design session, now spent
- [2-design.md](2-design/2-design.md) - how the page runs, the API key, what is remembered where, and the flow of culling a group
- [3-server-and-immich.md](2-design/3-server-and-immich.md) - the server's routes, the Immich calls and trashing safely
- [4-loading-and-zoom.md](2-design/4-loading-and-zoom.md) - how photos load, what stays in memory, and zoom in step
- [5-tasks.md](2-design/5-tasks.md) - repo setup, build order and the README
- [6-decisions.md](2-design/6-decisions.md) - four settled decisions, and the assumptions
- [7-review.md](2-design/7-review.md) - what the design review found and how each finding was settled
- [interfaces](2-design/interfaces/1-index.md) - every new type, and the keyboard shortcuts
- [unit-tests](2-design/unit-tests/01-index.md) - the test plan
- [build prompt](3-build/1-prompt.md) - starts the build session
- [build review prompt](3-build/2-review-prompt.md) - starts the build's review session
- [3-handoff-to-review.md](3-build/3-handoff-to-review.md) - what the build did differently, and the gate findings it cleared
- [4-review.md](3-build/4-review.md) - what the build review found and how each finding was settled
- [review-test-coverage](3-build/review-test-coverage/1-index.md) - which branches the tests reach, and the gaps
- [5-changes-after-review.md](3-build/5-changes-after-review.md) - what the user changed after the build review, which overrides the files above
