---
created: 2026-12-28
updated: 2026-12-28
---

# Deleting From A Group, And Closing It

## One Act Per Button

| Button              | Side by side takes                 | In the grid takes                      | Afterwards, side by side         |
|---------------------|------------------------------------|----------------------------------------|----------------------------------|
| Delete the unpicked | All but the picks and the marked   | The same, of the year chosen           | Closes, once all have moved      |
| Delete the culled   | The culled here                    | Every culled photo, whatever the year  | Stays open while photos are left |
| Archive the marked  | Those marked to archive here       | Every marked photo, whatever the year  | Stays open while photos are left |

SessionPhotoMover.trashCulled and SessionPhotoMover.archiveMarked gain the photos to look among. The grid passes the whole album, and the side-by-side view the photos compared.

## How A Group Closes

useScreen decides from the photos alone, with no signal from the session. It keeps the IDs of the group as it was opened. The group is still open while the current group shares at least one photo with them. Otherwise the grid shows, in the same render.

The effect in useScreen that then sets the screen to the grid stays. Without it, a new group sharing a photo with the old IDs would open by itself once it was selected.

### Why The Session Alone Cannot Tell

This is needed because CullState selects the next group by itself in three cases, and the side-by-side view shows whichever group is current:

- CullState.moveOn, after the unpicked are deleted.
- CullState.replaceAlbum, when deleting or archiving empties the group.
- CullState.replaceCurrentGroup, once its last photo is ungrouped. It now drops an empty group, which today stays.

Groups never share a photo, so the next group can never pass for the one opened.

### Next Group, And Photos Without A Group

"Next group" is the one case where the next should show. GroupComparison.openNext tells useScreen the next group's IDs in the same event. With no next group, it passes nothing on and the grid shows.

Photos compared without a group have no such mark. SessionPhotoMover.trashUnpicked says whether every photo moved, and SelectionComparison then closes the view.

## Deleting And Moving On In One Step

SessionPhotoMover.trashGroupUnpicked changes the state in this order, with no wait in between:

1. GroupMover.moveOn drops the group and marks it looked at, the deleted photos included, as today.
2. The deleted photos leave the album, and the report and the undo are set.
3. The request that saves the group as looked at is waited for.

Today step 2 comes after the request. The grid would then show the deleted photos for a moment, and drop them after it had scrolled. React renders steps 1 and 2 together, so the grid's first render has the photos that are left.

GroupMover.moveOn adds its failure to the message rather than replacing it, since the report is now there first.

## Where The Grid Shows

Per D7, the grid returns to the group just closed. GridPlace (new) holds what that takes, measured as the grid is left:

- The IDs listed then, in order.
- The first row in sight: its first photo, and that photo's height in the window.
- The photo with the focus.

useScreen keeps it for as long as the album is open, and adds the IDs of the group last compared. Opening a photo alone also measures it, so a group opened from there has a grid to go back to.

### Photos That Have Gone

Every photo GridPlace names is replaced by the nearest one still listed: itself, else the next one that is, else the last before it. This covers photos deleted, archived or hidden by the filter.

The place of the closed group is that rule applied to each of its photos.

### The Two Steps Of Returning

GridScroller does both before the browser paints, the first time it settles:

1. Scroll so that the held photo's row is at the height it had. Photos deleted above it change its row, not its height on screen.
2. If no photo at the group's place would then be in the window, even in part, scroll on to the first of them. With no such place, as after taking the last photo out of a selection, there is no second step.

So a group that was on screen shows the grid exactly as it was. One opened from off screen, or reached with "Next group", is scrolled to.

Example: 4 columns. Photo 40 starts the first row in sight, 20px of it cut off. The group is 38, 39, 41 and 42, and all but 41 are deleted. Photo 40 is now the 38th from 0, one row higher up the page. The page scrolls 314px less, so 40 is still 20px cut off. Photo 41 is beside it, so step 2 does nothing.

GridScroller.getScrollToHeld cannot do this. It leaves the page alone at the very top, which is where a view that fills the window has put it.

### What Has The Focus

The first photo at the group's place, else the photo that had it, else the first. The next group stays selected, so Enter opens it.

usePhotoList takes this photo as its first focus. Today it starts at the first photo and moves in an effect, which GridScroller would read as a new focus and scroll to. The selected group's first photo takes the focus only when it changes while the grid shows, as "Auto group" can make it do. When "Auto group" selects a group with the same first photo, the focus and the grid stay where they are.

### When It Is Not Used

- Coming back from one photo. The grid scrolls to that photo, as now.
- A new year or order. PhotoCells is made afresh and must scroll to the focus. AlbumGrid's place is spent once the grid has shown, so the new GridScroller gets none.
