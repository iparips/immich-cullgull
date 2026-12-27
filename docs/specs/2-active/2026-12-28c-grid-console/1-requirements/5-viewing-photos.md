---
created: 2026-12-28
updated: 2026-12-28
---

# Viewing One Photo, Or Several Side By Side

## The Top Menu When Viewing Photos

The view of one photo and the side-by-side view share one pattern. The menu keeps its controls for moving around, such as "Back to the grid", then the sections below. Arrange belongs to the grid alone.

| Section   | What it holds                                               | One photo | Side by side |
|-----------|-------------------------------------------------------------|-----------|--------------|
| Plan      | Pick, Cull, Archive. Side by side, also Ungroup or Take out | yes       | yes          |
| Carry out | Delete the unpicked, Delete the culled, Archive the marked  | no        | yes          |
| Undo      | Bring back the culled, Undo delete or archive               | no        | yes          |

- With one photo open there is only Plan, so the undo button that shows there today goes. After a delete, the user undoes it from the grid or side by side.
- Plan acts on the open photo or, side by side, on the one with the focus.
- Deleting and archiving become separate buttons. One button does both today.

## Deleting From A Group, And Leaving It

- Culling side by side narrows the choice: when the best photo is hard to see, the user rejects a few duds first, then picks from those left. A culled photo leaves the view at once, as now, and the rest get more room.
- Narrowing down needs no delete along the way. Once the best is picked, "Delete the unpicked" clears the duds and the rest together.
- Side by side, "Delete the rest" becomes "Delete the unpicked" and "Delete the culled". Each says how many photos it takes.
- "Delete the unpicked" takes the culled too, per D4, and closes the group.
- "Delete the culled" leaves the group open for the photos left, per D5. The group closes once none is left.
- Closing a group returns to the album grid at that group, never at the top. So does "Back to the grid".
- Where the group's place in the album was on screen when the grid was left, the grid is scrolled exactly as it was. Otherwise it scrolls to the group's place, as after "Next group", per D7 in [the design's decisions](../2-design/8-decisions.md).
- Once a group's photos are all gone, its place is where the next photo left now sits.
- "Next group" still opens the next group, per D6.
- Going back from one photo still shows that photo in the grid, as now.
- The "Choose another album" link does not show in the group view.
