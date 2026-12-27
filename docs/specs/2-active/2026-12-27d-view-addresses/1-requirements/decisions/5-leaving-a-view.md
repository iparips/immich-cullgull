---
created: 2026-12-27
updated: 2026-12-27
---

# Decisions: Leaving a view

## D7: Does "Back to the grid" undo the steps, or add one? [resolved 2026-12-27]

### Decision

Option 2, add a step. The user: it should work just like a normal browser back button, no smarts.

So one rule covers every view: each change of address adds a step, and going back shows what the earlier address holds.

### Problem

"Back to the grid", or Escape, leaves a photo or a group. The browser's back button then has to lead somewhere, and there are two sensible places.

Scenario: the user opens a photo from the grid, presses the right arrow 30 times, presses Escape, then presses the browser's back button.

### Option 1: Undo The Steps

Escape returns to the grid the user came from, as if they had gone back 31 times. Back then shows the list of albums.

Pros
- Back from the grid always leaves the album, however many photos were viewed.
- "Show unpicked" stays as the user last set it.

Cons
- After Escape, only the forward button retraces the photos.

### Option 2: Add A Step

Escape opens the grid as a new step. Back then shows the 31st photo, and 31 more presses lead to the first grid.

Pros
- Back always shows what was on screen just before.

Cons
- After viewing a few photos, the list of albums is dozens of presses away.
- Going back can undo "Show unpicked", as an earlier step holds the earlier filter.

### Recommendation

Option 1: Escape means the user is done with those photos, so back should not lead through them again.

## D8: Does going back retrace groups too? [resolved 2026-12-27]

### Decision

Yes, "Next group" adds a step like any other. The user: retrace groups, and where the group is not found, redirect to the album's grid.

Finished groups are still not kept, so in the scenario below going back opens the address of group 2, which is gone, and the grid shows instead. This takes neither option whole.

### Problem

The back button retraces every photo the user stepped through. "Next group" also steps on, but it finishes the group it leaves, which is then gone.

Scenario: the user opens group 1, presses "Next group" twice, then goes back once.

### Option 1: Go Back To The Grid

The user sees the grid, with groups 1 and 2 finished.

Pros
- Every press of back shows something that still exists.

Cons
- Photos and groups behave differently.

### Option 2: Reopen The Group Before

The user sees group 2 again, no longer finished.

Pros
- A group finished by mistake can be brought back.

Cons
- Finished groups have to be kept, and their photos taken off the looked-at list, which only grows today.
- Where the rest of a group was deleted, only its picks are left to show.

### Recommendation

Option 1: a finished group is meant to be gone, and bringing one back is a feature of its own.
