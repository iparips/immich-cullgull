---
created: 2026-12-29
updated: 2026-12-29
---

# Separate the culling code from code that posting will share

## Status

Shipped 2026-12-29.

| Stage        | Reviewed   | Findings   |
|--------------|------------|------------|
| Requirements | 2026-12-29 | 7: 7 fixed |
| Design       | 2026-12-29 | 7: 7 fixed |
| Build        | 2026-12-29 | None       |

The source splits into a culling side and a shared side, ready for a posting side, and the build refuses imports that cross the wrong way.

- [1-requirements.md](1-requirements/1-requirements.md) - why, and which code goes where
- [2-decisions.md](1-requirements/2-decisions.md) - two settled decisions
- [3-acceptance-criteria.md](1-requirements/3-acceptance-criteria.md) - the checks to run by hand once it is built
- [4-review.md](1-requirements/4-review.md) - what the requirements review found and how each finding was settled
- [1-prompt.md](2-design/1-prompt.md) - started the design session, and is spent
- [2-design.md](2-design/2-design.md) - the design: the new folders, and what is out of scope
- [3-placement.md](2-design/3-placement.md) - the side each file of the mixed packages goes to
- [4-interfaces.md](2-design/4-interfaces.md) - the classes that split, and who constructs them
- [5-import-rules.md](2-design/5-import-rules.md) - the build's import rules, the settings and AGENTS.md
- [6-tasks.md](2-design/6-tasks.md) - the commits, in order
- [7-decisions.md](2-design/7-decisions.md) - no open decision
- [8-review.md](2-design/8-review.md) - what the design review found and how each finding was settled
- [unit-tests/1-index.md](2-design/unit-tests/1-index.md) - where each test case goes
- [1-prompt.md](3-build/1-prompt.md) - starts the build session
- [2-review-prompt.md](3-build/2-review-prompt.md) - starts the build's review session
- [3-handoff-to-review.md](3-build/3-handoff-to-review.md) - what the builder hands to the review session
- [4-review.md](3-build/4-review.md) - what the build review checked, with no findings
- [5-review-test-coverage.md](3-build/5-review-test-coverage.md) - which branches the tests reach, class by class
