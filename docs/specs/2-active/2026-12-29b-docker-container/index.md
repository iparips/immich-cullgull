---
created: 2026-12-29
updated: 2026-12-29
---

# Run Cullgull in a Docker container

## Status

Active.

| Stage        | Reviewed   | Findings   |
|--------------|------------|------------|
| Requirements | 2026-12-29 | 7: 7 fixed |
| Design       | no         |            |
| Build        | no         |            |

Docker Compose keeps Cullgull running in the background and starts it with Docker. The page itself stays the same, and gains the address http://cullgull.localhost.

- [1-requirements.md](1-requirements/1-requirements.md) - why, and what the container must do
- [2-decisions.md](1-requirements/2-decisions.md) - two settled decisions, and the assumptions
- [3-acceptance-criteria.md](1-requirements/3-acceptance-criteria.md) - the checks to run by hand once it is built
- [4-review.md](1-requirements/4-review.md) - what the requirements review found and how each finding was settled
- [1-prompt.md](2-design/1-prompt.md) - starts the design session
