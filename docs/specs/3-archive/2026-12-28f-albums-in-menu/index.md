---
created: 2026-12-28
updated: 2026-12-28
---

# Show a photo's albums, and take photos out of them

## Status

Shipped 2026-12-28 in 921fedd.

| Stage        | Reviewed   | Findings                              |
|--------------|------------|---------------------------------------|
| Requirements | 2026-12-28 | 8: 7 fixed, 1 rejected                |
| Design       | 2026-12-28 | 9: 9 fixed                            |
| Build        | 2026-12-28 | 4: 4 fixed                            |

Each photo's card in the album grid lists the other albums it is in. The right-click menu lists every album the photos are in, ticked, and unticking one takes them out of it.

- [1-requirements.md](1-requirements/1-requirements.md) - why, and what the card and the menu show
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand against a real Immich
- [decisions](1-requirements/decisions/1-index.md) - six settled decisions, and the assumptions
- [3-review.md](1-requirements/3-review.md) - what the requirements review found
- [1-prompt.md](2-design/1-prompt.md) - started the design session, now spent
- [2-design.md](2-design/2-design.md) - what changes, the flow of a removal and its undo, and what is out of scope
- [3-the-card.md](2-design/3-the-card.md) - which lines a card shows, and how they are fitted
- [4-the-menu.md](2-design/4-the-menu.md) - the ticked albums, the albums to add to, the keys and the layout
- [5-overlapping-changes.md](2-design/5-overlapping-changes.md) - what shows while a request is under way, and after a refusal
- [wireframes](2-design/wireframes/1-index.md) - the grid with its lists, and the menu over it
- [interfaces](2-design/interfaces/1-index.md) - every new and changed type, the server's log, and the source references
- [unit-tests](2-design/unit-tests/1-index.md) - the test plan
- [6-tasks.md](2-design/6-tasks.md) - the build order, and what to check by hand while building
- [7-readme-text.md](2-design/7-readme-text.md) - the README's new text
- [8-decisions.md](2-design/8-decisions.md) - the assumptions. No decision is open
- [9-review.md](2-design/9-review.md) - what the design review found, and how each finding was settled
- [1-prompt.md](3-build/1-prompt.md) - starts the build session
- [2-review-prompt.md](3-build/2-review-prompt.md) - starts the build's review session
- [3-handoff-to-review.md](3-build/3-handoff-to-review.md) - where the build departed from the design, and the gate findings it cleared
- [4-review.md](3-build/4-review.md) - what the build review found, and how each finding was fixed
- [review-test-coverage](3-build/review-test-coverage/1-index.md) - which tests cover each changed method, and the gaps
