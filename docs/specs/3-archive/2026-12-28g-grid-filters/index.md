---
created: 2026-12-28
updated: 2026-12-28
---

# Filter the grid by star and orientation, and space out the View controls

## Status

Shipped 2026-12-28 in 4322591.

| Stage        | Reviewed   | Findings   |
|--------------|------------|------------|
| Requirements | 2026-12-28 | 9: 9 fixed |
| Design       | 2026-12-28 | 9: 9 fixed |
| Build        | 2026-12-28 | 3: 3 fixed |

The album grid can show only starred photos, those starred or picked, or those of one orientation, and its View controls fall into three spaced blocks: filter, sort and group.

- [1-requirements.md](1-requirements/1-requirements.md) - why, and what changes in the View section
- [decisions](1-requirements/decisions/1-index.md) - four settled decisions, and the assumptions
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand once it is built
- [3-review.md](1-requirements/3-review.md) - what the requirements review found and how each finding was settled
- [1-design.md](2-design/1-design.md) - what changes, the flow of choosing a filter, and the build order
- [2-interfaces.md](2-design/2-interfaces.md) - every new and changed type, with its construction sites
- [wireframes](2-design/wireframes/1-index.md) - the album grid with three filters chosen
- [unit-tests](2-design/unit-tests/1-index.md) - the test plan
- [3-decisions.md](2-design/3-decisions.md) - the design's two assumptions, with no decision open
- [4-styles-and-readme.md](2-design/4-styles-and-readme.md) - the spacing of the blocks, and the README's new text
- [5-review.md](2-design/5-review.md) - what the design review found and how each finding was settled
- [1-handoff-to-review.md](3-build/1-handoff-to-review.md) - what the build did differently, and the gate finding it cleared
- [2-review-prompt.md](3-build/2-review-prompt.md) - starts the build's review session
- [3-review.md](3-build/3-review.md) - what the build review found and how each finding was settled
- [4-review-test-coverage.md](3-build/4-review-test-coverage.md) - which branches the tests reach, by production class
