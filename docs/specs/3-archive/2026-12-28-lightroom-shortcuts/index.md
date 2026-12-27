---
created: 2026-12-28
updated: 2026-12-28
---

# Cull with X, one photo or many

## Status

Shipped 2026-12-28.

| Stage        | Reviewed   | Findings   |
|--------------|------------|------------|
| Requirements | 2026-12-28 | 3: 3 fixed |
| Design       | 2026-12-28 | 5: 5 fixed |
| Build        | 2026-12-28 | none       |

X culls, U takes the cull off and P picks, as in Lightroom. In the album grid, X and U act on every selected photo.

- [1-requirements.md](1-requirements/1-requirements.md) - why, and what each key does
- [2-decisions.md](1-requirements/2-decisions.md) - D1 and D2, settled, and the assumptions
- [3-acceptance-criteria.md](1-requirements/3-acceptance-criteria.md) - the checks to run by hand once it is built
- [4-review.md](1-requirements/4-review.md) - what the requirements review found and how each finding was settled
- [1-design.md](2-design/1-design.md) - what changes, the new type and the build order
- [2-unit-tests.md](2-design/2-unit-tests.md) - the test plan
- [3-decisions.md](2-design/3-decisions.md) - no open decision, and one assumption
- [4-changed-files.md](2-design/4-changed-files.md) - the edits to existing code, and the README text
- [5-review.md](2-design/5-review.md) - what the design review found and how each finding was settled
- [1-review-prompt.md](3-build/1-review-prompt.md) - starts the build's review session
- [2-handoff-to-review.md](3-build/2-handoff-to-review.md) - what the review needs to know about the build
- [3-review.md](3-build/3-review.md) - what the build review checked, with no findings
- [4-review-test-coverage.md](3-build/4-review-test-coverage.md) - which branches the tests reach, and the small gaps
