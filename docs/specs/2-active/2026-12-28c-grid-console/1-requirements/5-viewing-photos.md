---
created: 2026-12-28
updated: 2026-12-28
---

# Viewing One Photo, Or Several Side By Side

## The Top Menu When Viewing Photos

The view of one photo and the side-by-side view share one pattern. The menu keeps its controls for moving around, such as "Back to the grid", then the sections below. View belongs to the grid alone.

| Section   | What it holds                                               | One photo | Side by side |
|-----------|-------------------------------------------------------------|-----------|--------------|
| Plan      | Pick, Cull, Favourite, and Ungroup or Take out              | yes       | yes          |
| Commit    | Delete the unpicked, Delete the culled, Archive             | yes       | yes          |
| Undo      | Undo the latest cull, delete or archive                     | yes       | yes          |

- With one photo open there is no Ungroup, Take out or delete.
- Archive takes the open photo at once, per D9, then shows the next one. Side by side it takes the photo with the focus, and each photo also has the button itself.
- Plan and Archive act on the open photo or, side by side, on the one with the focus.
- Deleting and archiving become separate buttons. One button does both today.

## Changing Favourites

- With one photo open, or side by side, the user can make a photo a favourite in Immich, or take that off. Side by side, each photo also has the button itself.
- F does the same, for the open photo or the one with the focus.
- A photo made a favourite is picked too, and loses its cull or its mark to archive, since favourites count as picked.
- Taking the favourite off leaves the pick, per D8 in [the design's decisions](../2-design/8-decisions.md).
- The change shows at once. When Immich refuses it, the page goes back to what Immich holds and says why.

## Deleting From A Group, And Leaving It

- Culling side by side narrows the choice: when the best photo is hard to see, the user rejects a few duds first, then picks from those left. A culled photo leaves the view at once, as now, and the rest get more room.
- Narrowing down needs no delete along the way. Once the best is picked, "Delete the unpicked" clears the duds and the rest together.
- Side by side, "Delete the rest" becomes "Delete the unpicked" and "Delete the culled". Each says how many photos it takes.
- "Delete the unpicked" takes the culled too, per D4, and closes the group. It needs no pick, since some groups have no keeper.
- "Delete the culled" leaves the group open for the photos left, per D5. The group closes once none is left.
- Closing a group returns to the album grid at that group, never at the top. So does "Back to the grid".
- Where the group's place in the album was on screen when the grid was left, the grid is scrolled exactly as it was. Otherwise it scrolls to the group's place, as after "Next group", per D7 in [the design's decisions](../2-design/8-decisions.md).
- Once a group's photos are all gone, its place is where the next photo left now sits.
- "Next group" still opens the next group, per D6.
- Going back from one photo still shows that photo in the grid, as now.
- The "Choose another album" link does not show in the group view.
