---
created: 2026-12-27
updated: 2026-12-28
---

# Give each view its own address

## Status

Shipped 2026-12-28.

| Stage        | Reviewed   | Findings                       |
|--------------|------------|--------------------------------|
| Requirements | 2026-12-27 | 10: 8 fixed, 2 parked (D7, D8) |
| Design       | 2026-12-28 | 16 in two rounds: 16 fixed     |
| Build        | 2026-12-28 | 2: 2 fixed                     |

The browser's back button works in the culling page, and each view has an address that can be reloaded or bookmarked.

- [1-requirements.md](1-requirements/1-requirements.md) - why, and what the user can do once it is built
- [decisions](1-requirements/decisions/1-index.md) - twelve settled decisions, and the assumptions
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand once it is built
- [3-review.md](1-requirements/3-review.md) - what the requirements review found and how each finding was settled
- [1-prompt.md](2-design/1-prompt.md) - started the design session, now spent
- [2-design.md](2-design/2-design.md) - what changes, the flow of finishing or leaving a group, and the code it touches
- [3-addresses.md](2-design/3-addresses.md) - what each address looks like, and how it decides what shows
- [4-groups.md](2-design/4-groups.md) - what identifies a group, when groups are stored, read and dropped, and the "Delete group" button
- [8-leaving-a-view.md](2-design/8-leaving-a-view.md) - what happens when an address leads nowhere, and where the grid starts again
- [9-references.md](2-design/9-references.md) - every file the change touches, with its lines
- [wireframes](2-design/wireframes/1-index.md) - the album grid, the list of albums, and an album that cannot be read
- [interfaces](2-design/interfaces/1-index.md) - every new and changed type
- [unit-tests](2-design/unit-tests/1-index.md) - the test plan
- [5-tasks.md](2-design/5-tasks.md) - the build order, the build flag and the README text
- [6-decisions.md](2-design/6-decisions.md) - D9, settled, and the assumptions
- [7-review.md](2-design/7-review.md) - what the design review found and how each finding was settled
- [1-prompt.md](3-build/1-prompt.md) - starts the build session
- [2-review-prompt.md](3-build/2-review-prompt.md) - starts the build's review session
- [3-handoff-to-review.md](3-build/3-handoff-to-review.md) - where the build departs from the design, and the findings it cleared
- [4-review.md](3-build/4-review.md) - what the build review found and how each finding was settled
- [review-test-coverage](3-build/review-test-coverage/1-index.md) - what the tests cover, and what they leave out
