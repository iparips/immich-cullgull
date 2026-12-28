---
created: 2026-12-28
updated: 2026-12-28
---

# Turn screenshots into a list of weekly picks

## Status

Active. Built on the branch screenshot-picks, with its review owed. No design review covers what came after the first: deleting in place of archiving, the button in the Commit section, the large screenshot, quotes, and the fit with [the grid console](../../3-archive/2026-12-28c-grid-console/index.md).

| Stage        | Reviewed   | Findings   |
|--------------|------------|------------|
| Requirements | 2026-12-28 | 7: 7 fixed |
| Design       | 2026-12-28 | 9: 9 fixed |
| Build        | 2026-12-28 | 3: 3 fixed |

The user selects screenshots in the grid, a model hosted by Mistral reads them, and the page shows a markdown list to paste into Obsidian. A quote is copied word for word. One button copies the list and moves the screenshots to Immich's trash.

- [1-requirements.md](1-requirements/1-requirements.md) - why, and what the user can do once it is built
- [decisions](1-requirements/decisions/1-index.md) - four settled decisions, and the assumptions
- [3-acceptance-criteria.md](1-requirements/3-acceptance-criteria.md) - the checks to run by hand once it is built
- [4-review.md](1-requirements/4-review.md) - what the requirements review found and how each finding was settled
- [1-prompt.md](2-design/1-prompt.md) - started the design session, now spent
- [2-design.md](2-design/2-design.md) - what changes, the flow of reading and deleting, and the code it touches
- [3-reading-screenshots.md](2-design/3-reading-screenshots.md) - what the model is asked, and how each answer is tied to its screenshot, checked and merged
- [4-sending-to-mistral.md](2-design/4-sending-to-mistral.md) - the image size, the request, its failures, and the log
- [5-weekly-picks-screen.md](2-design/5-weekly-picks-screen.md) - the button, the screen, the selection, the markdown, one screenshot large, and the two other specs it meets
- [wireframes](2-design/wireframes/1-index.md) - what the grid and each state of the new screen look like
- [interfaces](2-design/interfaces/1-index.md) - every new and changed type
- [unit-tests](2-design/unit-tests/1-index.md) - the test plan
- [6-tasks.md](2-design/6-tasks.md) - the build order, and what to check by hand while building
- [7-readme-text.md](2-design/7-readme-text.md) - the new text for the README, .env.example and AGENTS.md
- [8-decisions.md](2-design/8-decisions.md) - the assumptions. No decision is open
- [9-review.md](2-design/9-review.md) - what the design review found and how each finding was settled
- [1-prompt.md](3-build/1-prompt.md) - starts the build session
- [2-review-prompt.md](3-build/2-review-prompt.md) - starts the build's review session
- [3-handoff-to-review.md](3-build/3-handoff-to-review.md) - where the build departed from the design, and the findings it cleared
- [4-review.md](3-build/4-review.md) - what the build review found and how each finding was settled
- [review-test-coverage](3-build/review-test-coverage/1-index.md) - which branches the tests reach, class by class
