---
created: 2026-12-27
updated: 2026-12-28
---

# Archive photos, and cull the whole timeline

## Status

Shipped 2026-12-28.

| Stage        | Reviewed   | Findings                  |
|--------------|------------|---------------------------|
| Requirements | 2026-12-27 | 10: 9 fixed, 1 rejected   |
| Design       | 2026-12-27 | 9: 9 fixed                |
| Build        | 2026-12-27 | 4: 4 fixed                |

A first version was built before this spec, on the branch album-culling-page. The build changed these parts of it:

- It archived a photo as soon as Archive was pressed, which D2 replaced.
- It showed an album's archived photos, which D3 hides.
- It needed a pick to finish a group, which D4 changed.
- It tagged a cull "cull", which D6 renamed.

- [1-requirements.md](1-requirements/1-requirements.md) - why, and what the user can do
- [decisions](1-requirements/decisions/1-index.md) - six settled decisions, and the assumptions
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand once it is built
- [3-review.md](1-requirements/3-review.md) - what the requirements review found and how each finding was settled
- [1-prompt.md](2-design/1-prompt.md) - started the design session, now spent
- [2-design.md](2-design/2-design.md) - what changes, the flow of finishing a group, and the code it touches
- [3-finishing-a-group.md](2-design/3-finishing-a-group.md) - what the button does, the recheck, failures and undo
- [interfaces](2-design/interfaces/1-index.md) - every new and changed type
- [unit-tests](2-design/unit-tests/1-index.md) - the test plan
- [4-tasks.md](2-design/4-tasks.md) - the build order and the log lines
- [5-readme.md](2-design/5-readme.md) - the README text
- [6-view-addresses.md](2-design/6-view-addresses.md) - what the builder of the view addresses spec will find changed
- [7-decisions.md](2-design/7-decisions.md) - one settled decision, D7, and the assumptions
- [8-review.md](2-design/8-review.md) - what the design review found and how each finding was settled
- [1-prompt.md](3-build/1-prompt.md) - started the build session, now spent
- [2-review-prompt.md](3-build/2-review-prompt.md) - starts the build's review session
- [3-handoff-to-review.md](3-build/3-handoff-to-review.md) - what the build did differently from the design, and the gate findings it fixed
- [4-review.md](3-build/4-review.md) - what the build review found and how each finding was settled
- [5-review-test-coverage.md](3-build/5-review-test-coverage.md) - which branches the tests reach, and the gaps
