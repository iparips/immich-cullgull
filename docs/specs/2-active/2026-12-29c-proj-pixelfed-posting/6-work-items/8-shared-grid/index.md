---
created: 2027-01-01
updated: 2027-01-01
---

# Move the culling grid to shared code

## Status

Active. Enabling work: it changes nothing for the user, and makes [Ungrouped](../5-ungrouped/index.md) possible.

| Stage  | Reviewed   | Findings   |
|--------|------------|------------|
| Design | 2027-01-01 | 9: 9 fixed |
| Build  | 2027-01-01 | 4: 4 fixed |

Ungrouped shows loose photos in a grid that works as the culling grid does. That grid is in src/culling, which posting cannot import. This moves the parts both pages need to src/shared. Part of [posting to Pixelfed](../../index.md).

It has no requirements stage, since it adds nothing to require. It is done when:

- The grid, the selection, the right-click menu and "Thumbnail size" are in src/shared, and culling uses them from there.
- Every test of the culling page passes, changed only in what it imports. The design names [six exceptions](1-design/unit-tests/1-index.md#tests-that-change-more-than-an-import), and no expected value in them changes.
- Nothing the user sees or presses on the culling page has changed.

- [1-prompt.md](1-design/1-prompt.md) - started the design session; spent
- [2-design.md](1-design/2-design.md) - what every grid does and what only culling does, how culling passes its part in, and what Ungrouped has to bring
- [3-interfaces.md](1-design/3-interfaces.md) - what each package exports, and the types of the cell and the selection
- [4-interfaces-grid-and-menu.md](1-design/4-interfaces-grid-and-menu.md) - the grid, the menu, and what changes in culling
- [unit-tests/1-index.md](1-design/unit-tests/1-index.md) - which tests cover what, and the six that change more than an import
- [5-tasks.md](1-design/5-tasks.md) - the commits, each file's move, the styles and the docs
- [6-decisions.md](1-design/6-decisions.md) - two assumptions, and no open decision
- [7-review.md](1-design/7-review.md) - what the review of the design found
- [1-prompt.md](2-build/1-prompt.md) - starts the build session
- [2-review-prompt.md](2-build/2-review-prompt.md) - starts the build's review session
- [3-handoff-to-review.md](2-build/3-handoff-to-review.md) - what the build changed from the design, and how it was checked
- [4-review.md](2-build/4-review.md) - what the review of the build found
- [5-review-test-coverage.md](2-build/5-review-test-coverage.md) - which test covers each changed branch

## To Keep In Mind

- Shared code holds no culling rule, so picks, culls and what the menu offers stay in culling, and are passed in.
- The thumbnail size is saved in the browser, which keeps it apart by address. The Posts page has its own address, so each page keeps its own size under the same name.
- No other culling work should be under way while it moves.
