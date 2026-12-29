---
created: 2026-12-29
updated: 2026-12-29
---

# Separate the culling code from code that posting will share

## Status

Active.

| Stage        | Reviewed   | Findings   |
|--------------|------------|------------|
| Requirements | 2026-12-29 | 7: 7 fixed |
| Design       | no         |            |
| Build        | no         |            |

The source splits into a culling side and a shared side, ready for a posting side, and the build refuses imports that cross the wrong way.

- [1-requirements.md](1-requirements/1-requirements.md) - why, and which code goes where
- [2-decisions.md](1-requirements/2-decisions.md) - two settled decisions, and the assumptions
- [3-acceptance-criteria.md](1-requirements/3-acceptance-criteria.md) - the checks to run by hand once it is built
- [4-review.md](1-requirements/4-review.md) - what the requirements review found and how each finding was settled
- [1-prompt.md](2-design/1-prompt.md) - starts the design session
