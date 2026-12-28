---
created: 2026-12-28
updated: 2026-12-28
---

# Sort the controls into a console, and show the grid by month

## Status

Shipped 2026-12-28.

| Stage        | Reviewed   | Findings                 |
|--------------|------------|--------------------------|
| Requirements | 2026-12-28 | 11: 10 fixed, 1 rejected |
| Design       | 2026-12-28 | 19: 19 fixed             |
| Build        | 2026-12-28 | 4: 4 fixed               |

The album grid gets a console on the right and can show its photos by month. The other two views get a top menu in clear sections, and ? lists the shortcuts. A group can be cleared of its culled or its unpicked photos, and closing it returns to that group's place in the grid. With photos open, the user can also change favourites.

Favourites were added after the requirements review, which does not cover them. The second design review does. Archiving at once and undoing in steps came after the build review, so no review covers them.

- [1-requirements.md](1-requirements/1-requirements.md) - why, and what changes in each view
- [4-album-grid.md](1-requirements/4-album-grid.md) - the console, the month headings and what Enter opens
- [5-viewing-photos.md](1-requirements/5-viewing-photos.md) - the top menu, changing favourites, deleting from a group, and leaving it
- [decisions](1-requirements/decisions/1-index.md) - nine settled decisions, and the assumptions
- [3-acceptance-criteria.md](1-requirements/3-acceptance-criteria.md) - the checks to run by hand once it is built
- [6-review.md](1-requirements/6-review.md) - what the requirements review found and how each finding was settled
- [1-prompt.md](2-design/1-prompt.md) - started the design session, now spent
- [2-design.md](2-design/2-design.md) - what changes, the flow of deleting a group's unpicked photos, and the code it touches
- [wireframes](2-design/wireframes/1-index.md) - what the three views and the shortcuts pane look like
- [3-month-headings.md](2-design/3-month-headings.md) - where headings and rows sit in a grid that draws only some rows, and the arrow keys
- [4-closing-a-group.md](2-design/4-closing-a-group.md) - splitting the delete, and where the grid shows afterwards
- [5-controls.md](2-design/5-controls.md) - the console, the menus, Enter, the shortcuts pane and the styles
- [interfaces](2-design/interfaces/1-index.md) - every new and changed type
- [unit-tests](2-design/unit-tests/01-index.md) - the test plan
- [6-tasks.md](2-design/6-tasks.md) - the build order, in four parts that can each ship alone
- [7-readme-text.md](2-design/7-readme-text.md) - the README's new text
- [8-decisions.md](2-design/8-decisions.md) - D7 and D8, settled, and the assumptions
- [9-review.md](2-design/9-review.md) - what the design review found and how each finding was settled
- [1-prompt.md](3-build/1-prompt.md) - starts the build session
- [2-review-prompt.md](3-build/2-review-prompt.md) - starts the build's review session
- [3-handoff-to-review.md](3-build/3-handoff-to-review.md) - what the build did differently, what was checked in Chrome, and the gate findings it cleared
- [4-review.md](3-build/4-review.md) - what the build review found and how each finding was settled
- [review-test-coverage](3-build/review-test-coverage/1-index.md) - which branches of the changed code the tests cover, and the gaps
- [5-pr-description.md](3-build/5-pr-description.md) - the pull request's text
