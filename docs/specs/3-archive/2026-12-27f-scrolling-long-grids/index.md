---
created: 2026-12-27
updated: 2026-12-28
---

# Keep a long grid fast

## Status

Shipped 2026-12-28.

| Stage        | Reviewed   | Findings               |
|--------------|------------|------------------------|
| Requirements | 2026-12-28 | 9: 8 fixed, 1 rejected |
| Design       | 2026-12-28 | 8: 8 fixed             |
| Build        | no         |                        |

The grid stays quick with tens of thousands of photos, by drawing only those near the screen.

- [1-requirements.md](1-requirements/1-requirements.md) - why, and what stays the same for the user
- [2-decisions.md](1-requirements/2-decisions.md) - D1, settled, and the assumptions
- [3-acceptance-criteria.md](1-requirements/3-acceptance-criteria.md) - the checks to run by hand once it is built
- [4-review.md](1-requirements/4-review.md) - what the requirements review found and how each finding was settled
- [1-prompt.md](2-design/1-prompt.md) - started the design session, now spent
- [2-design.md](2-design/2-design.md) - what changes, and how the grid knows what is near the screen
- [3-interfaces.md](2-design/3-interfaces.md) - every new type
- [4-changed-files.md](2-design/4-changed-files.md) - every changed type, and the CSS
- [5-tasks.md](2-design/5-tasks.md) - the build order, and the speeds to match
- [unit-tests](2-design/unit-tests/1-index.md) - the test plan
- [6-decisions.md](2-design/6-decisions.md) - D2, settled during the build, and the assumptions
- [7-review.md](2-design/7-review.md) - what the design review found and how each finding was settled
- [1-prompt.md](3-build/1-prompt.md) - starts the build session
- [2-review-prompt.md](3-build/2-review-prompt.md) - starts the build's review session
- [3-handoff-to-review.md](3-build/3-handoff-to-review.md) - what the build changed from the design, and the findings it cleared
