---
created: 2026-12-28
updated: 2026-12-28
---

# Moving To The Next Group

## D6: Does "Next group" still open the next group? [resolved 2026-12-28]

### Decision

Option 1. The user: go with the recommendation.

The user later settled where the grid shows after "Next group": at the group just closed, not where the first was opened. D7 in [the design's decisions](../../2-design/8-decisions.md) holds that answer.

### Problem

"Next group", or N, closes the group on screen and opens the next. Other ways of closing a group will return to the album grid, where it was opened.

Scenario: the user has grouped an album into 40 groups, judged the first, and presses N.

### Option 1: Keep It

Group 2 opens. Pressing "Back to the grid" later shows the album where group 1 was opened.

Pros
- Going through many groups without deleting still takes one key each.

Cons
- One way of closing a group does not return to the album.

### Option 2: Remove It

The button and the key go. The user returns to the grid, then opens group 2 from there.

Pros
- Every way of closing a group does the same.

Cons
- Each group takes an extra step.

### Recommendation

Option 1: its name says where it goes.
