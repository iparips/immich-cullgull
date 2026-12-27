---
created: 2026-12-27
updated: 2026-12-27
---

# Decisions: The back button

## D1: Does the browser's back button finish a group? [resolved 2026-12-27]

### Decision

Option 1, going back only leaves the view. The user took the recommendation.

### Problem

The button "Back to the grid" in a group marks its photos as looked at, and drops the group. "Group by time" then skips those photos. The browser's back button does nothing of the kind, as it leaves the page.

Scenario: the user opens group 3 of 10, glances at it, and swipes back on the trackpad.

### Option 1: Going Back Only Leaves The View

The user sees the grid with all 10 groups still there, group 3 included. "Next group" and the on-screen "Back to the grid" finish a group, as they do now.

Pros
- An accidental swipe loses nothing.
- Going forward again can open the same group.

Cons
- Two ways back to the grid do different things.

### Option 2: Going Back Finishes The Group

The user sees the grid with 9 groups. Group 3 is gone, and its photos count as looked at.

Pros
- Both ways back do the same.

Cons
- A swipe made by accident hides photos from the next grouping. Undoing that means editing a file.
- Going forward again has no group to open.

### Recommendation

Option 1: the browser's back button is easy to press by accident, so it should change nothing.

## D4: Does going back retrace every photo the user stepped through? [resolved 2026-12-27]

### Decision

Option 2, go back one photo. The user: the back button retraces every photo.

### Problem

In the view of one photo, the arrow keys show the next photo. In a group, "Next group" shows the next group. Each could add a step for the back button to retrace, or not.

Scenario: the user opens a photo from the grid, presses the right arrow 30 times, then goes back once.

### Option 1: Go Back To The Grid

The user sees the grid, at the photo they reached.

Pros
- One press leaves the view, however long the user browsed.

Cons
- The back button cannot return to the photo before. The left arrow does that.

### Option 2: Go Back One Photo

The user sees the 30th of the 31 photos. Reaching the grid takes 30 more presses, or Escape.

Pros
- It retraces exactly what was on screen.

Cons
- The back button becomes a slower left arrow.
- After "Next group" it leads to a group that is finished and gone.

### Recommendation

Option 1: the left arrow already goes back one photo, and nothing else in the browser leaves the view.
