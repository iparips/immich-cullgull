---
created: 2026-12-28
updated: 2026-12-28
---

# Design Decisions

No decision is open.

## D8: Is a photo still picked once it is no longer a favourite? [resolved 2026-12-28]

### Decision

Option 1. The user: it stays picked, since favourites and picks are different.

### Problem

This page counts every Immich favourite as picked. The user compares photos A and B. A is the favourite, so it shows as picked, though nobody picked it here. The user prefers B, makes B a favourite and takes the favourite off A. Next, they press "Delete the unpicked".

### Option 1: It Stays Picked

A keeps its pick, now as a tag in Immich. The delete leaves both A and B. To let A go, the user presses P on it first.

Pros
- Taking a star off never lines a photo up to be deleted.

Cons
- Swapping the favourite and dropping the old one takes one more press.

### Option 2: It Is Unpicked Too

A loses its pick, so the delete takes it.

Pros
- Swapping the favourite and dropping the old one takes no further press.

Cons
- A photo that was a favourite a moment ago can be deleted by a press meant for the others.

### Recommendation

Option 1: the star and the pick are separate choices, and only the pick should decide what is deleted. The build differs by a line.

## D7: Where does the grid show when a later group is closed? [resolved 2026-12-28]

### Decision

Option 2. The user: when the group is closed, the scroll level should go back to that group, rather than restarting at the top of the grid.

### Problem

The user opens group 1 from the grid, presses "Next group" until group 9 shows, then presses "Back to the grid". Group 9 is far down the album. The requirements said the grid shows where it was when group 1 was opened. The same happens when Enter opens a group that is off screen.

### Option 1: Where The Grid Was Left

The grid shows the photos around group 1.

Pros
- The grid never moves unless the user scrolls it.

Cons
- The user has to find where they had got to.

### Option 2: At The Group Just Closed

The grid shows the photos around group 9. A group that was on screen when the grid was left leaves the grid exactly as it was.

Pros
- The user goes on from where they are.

Cons
- The grid can show a part of the album that the user did not scroll to.

### Recommendation

Option 2: it is what the user asked for, and it gives the same result as option 1 whenever the group was on screen.

## Assumptions

- Immich refuses to change the favourite of a photo that another user owns. This was not confirmed. If it accepts, the change goes through and nothing else differs.
- Immich takes isFavorite in the request the page already uses to archive, PATCH /api/assets. Its documentation lists the field and the asset.update permission. If an older Immich refuses it, the page shows the error and the star goes back.
- A group counts as on screen when any part of any of its photos is. If the user wants the whole group in view, the grid scrolls more often on closing a group.
- The first photo at the closed group's place gets the focus, though the next group is the one selected. If the focus should go to the next group, the grid would scroll away from the one just closed.
- Up and down do not remember the column. If drifting to the left through short months annoys, usePhotoList must keep the column between presses.
- Up and down reach the last photo of a short last row without months too, for one rule in both layouts. If the old stop is wanted there, GridRows.findInNextRow needs a second rule.
- Undo puts photos back in the album, not in the group they were deleted from. If they should return to an open group, the session must keep the group as it was.
- "Delete the unpicked" marks the whole group looked at, as finishing a group does today. After an undo, "Auto group" does not offer those photos again.
- The session's message shows at the foot of the console in the grid. If it should be more visible, only its place changes.
- A "Shortcuts (?)" button is added to each view, since the user could not find the shortcuts. If it is clutter, it goes and the key stays.
- The console is 250px wide. If the auto group line reads badly at that width, the width changes and nothing else.
- Turning on the month headings does not scroll to the focus. If it should, PhotoCells is made afresh, as for a new year.
