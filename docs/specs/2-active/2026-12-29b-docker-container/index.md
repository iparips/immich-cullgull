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
| Design       | 2026-12-29 | 5: 5 fixed |
| Build        | 2026-12-29 | None       |

Docker Compose keeps Cullgull running in the background and starts it with Docker. The page itself stays the same, and gains the address http://cullgull.localhost.

- [1-requirements.md](1-requirements/1-requirements.md) - why, and what the container must do
- [2-decisions.md](1-requirements/2-decisions.md) - two settled decisions, and the assumptions
- [3-acceptance-criteria.md](1-requirements/3-acceptance-criteria.md) - the checks to run by hand once it is built
- [4-review.md](1-requirements/4-review.md) - what the requirements review found and how each finding was settled
- [1-prompt.md](2-design/1-prompt.md) - started the design session; spent
- [2-design.md](2-design/2-design.md) - how the server knows it is in a container, and what changes for the user
- [3-interfaces.md](2-design/3-interfaces.md) - the new class and the changed lines
- [4-container-files.md](2-design/4-container-files.md) - the Dockerfile, .dockerignore and compose.yaml, and why each line is there
- [5-docs-text.md](2-design/5-docs-text.md) - the new text for the README and the user guide
- [6-unit-tests.md](2-design/6-unit-tests.md) - the test plan
- [7-decisions.md](2-design/7-decisions.md) - D3, the container as the only way to run it, and four assumptions
- [8-tasks.md](2-design/8-tasks.md) - the commits, in order, and how to try the container safely
- [9-review.md](2-design/9-review.md) - what the design review found and how each finding was settled
- [1-prompt.md](3-build/1-prompt.md) - starts the build session
- [2-review-prompt.md](3-build/2-review-prompt.md) - starts the build's review session
- [3-handoff-to-review.md](3-build/3-handoff-to-review.md) - what the builder checked, for the review session
- [4-review.md](3-build/4-review.md) - the build review, which found nothing to fix
- [5-review-test-coverage.md](3-build/5-review-test-coverage.md) - which tests reach each new branch
