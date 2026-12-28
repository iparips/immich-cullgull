---
created: 2026-12-28
updated: 2026-12-28
---

# The Gap Field

## D2: What happens to the "Gap in seconds" field? [resolved 2026-12-28]

### Decision

Option 1, with a shorter label. The user: go with the rename. Once it was built, its sentence broke over two lines, and the user retitled the field: autogroup tolerance (sec).

### Problem

"Group by time" puts photos taken in quick succession into one group. The field sets the longest pause allowed between one photo and the next, 10 seconds unless changed. Its label says none of that.

Scenario: photos are taken at 0, 8, 16 and 60 seconds. With 10 in the field, the first three form a group, since each is within 10 seconds of the one before. The last stays out.

### Option 1: Say What It Does

The console reads "Auto group photos taken within [10] seconds of each other".

Pros
- The user can widen it for slow bursts, or narrow it for fast ones.

Cons
- The console keeps a field that is seldom changed.

### Option 2: Remove It

The button always uses 10 seconds.

Pros
- Nothing to understand.

Cons
- Photos posed 15 seconds apart must be grouped by hand.

### Recommendation

Option 1: the wording was the problem, and the right pause differs between a burst and a posed shot.
