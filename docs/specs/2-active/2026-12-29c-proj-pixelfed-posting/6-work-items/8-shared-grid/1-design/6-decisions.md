---
created: 2027-01-01
updated: 2027-01-01
---

# Decisions: Shared Grid

No decision is open. The user can still change the two choices that reach past this work item: the names in shared code, and the six tests that change more than an import. [2-design.md](2-design.md#choices-worth-knowing) and [unit-tests/1-index.md](unit-tests/1-index.md#tests-that-change-more-than-an-import) give the reasons.

## Assumptions

- No other culling work is under way while this moves. If some is, git follows a moved file, but not the lines that leave one file for another, such as the ul of photo-cells.tsx. Those changes would have to be made again by hand.
- Ungrouped draws one PhotoCell per photo in a list with the class grid, as culling does. If its design wants another layout, such as rows of unequal height, GridRows does not fit and the drawing has to change.
