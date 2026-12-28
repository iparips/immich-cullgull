---
created: 2026-12-28
updated: 2026-12-28
---

# Filter the grid by star and orientation, and space out the View controls

## Motivation

The View section of the album grid's console runs its controls together. The year, the order, the marks filter and the grouping sit at one even spacing, with the order between the two filters. Nothing shows which controls belong together.

The marks filter also cannot single out starred photos, which are Immich's favourites. It offers All, Unpicked, Picked and Culled.

The use behind both new filters is filling a photo frame's album. The user wants to see the photos they liked, starred or picked, and add them to that album. The frame shows only landscape photos, so the grid must also filter by orientation.

## In Scope

The View section holds three blocks, in this order, with a gap between blocks that is visibly wider than the gap within one:

1. Filter: the year, the marks filter, then the orientation.
2. Sort: oldest or newest first.
3. Group: "Group by month", "Auto group (A)" and its tolerance.

The marks filter:

- It is a dropdown, like the year.
- It offers All, Unpicked, Culled, Picked, Starred, and Starred or Picked, in that order.
- Unpicked still includes culled photos, as "Delete the unpicked" does.
- Starred shows the photos that are favourites in Immich, whatever their mark.
- Starred or Picked shows every photo that is either one.
- The R shortcut, which switches between Unpicked and All, goes. So does its line in the list of shortcuts.

The orientation filter:

- It is a dropdown offering All orientations, Landscape and Portrait. It starts at All orientations.
- Landscape shows photos wider than they are tall, and Portrait those taller than they are wide, as displayed after any rotation or crop.

The three filters work together: a photo shows only when it passes the year, the marks filter and the orientation. As now, they also decide which photos the previous and next arrows reach once one photo is open. That photo stays listed even when it no longer passes.

"Delete the unpicked" in the grid:

- It still deletes every unpicked photo of the year chosen, whatever the marks filter or the orientation.
- When either of those two filters hides some of the photos it would delete, the button says how many, as in "Delete the 50 unpicked (20 hidden)". With a year chosen it reads "Delete the 50 unpicked of 2024 (20 hidden)".

"Auto group" also ignores the marks filter and the orientation.

After a choice made with the mouse from any dropdown in the View section, the grid's shortcuts work at once, with no click elsewhere first. A dropdown changed with the keyboard keeps the focus, as a button pressed with a key does, so that Tab moves on from it.

The README's "Years And Order" section describes the new choices, and its table of shortcuts loses R. "Deleting And Restoring" tells the user to choose "Unpicked" to check photos before deleting them. It must add that "All orientations" is needed too.

Open decisions and assumptions are in [decisions](decisions/1-index.md).

## Out of Scope

- Keeping the new filters in the page's address. The unbuilt spec 2026-12-27d-view-addresses puts the year and the marks filter there, and takes these on when it is built.

## References

### Task

- src/culling/cull-album.ts - open first, for what each filter shows: MarkFilter and CullAlbum.getListedPhotos (culling)
- src/page/views/grid/console/view-section.tsx - open when laying out the three blocks and the dropdowns
- src/page/views/grid/console/grid-console.tsx - open when changing the label of "Delete the unpicked"
- src/page/views/album-view.tsx - open when passing the filters to the view of one photo
- src/page/hooks/use-blur-on-click.ts - open when making a dropdown give the keyboard back

### Project

- [2026-12-27d-view-addresses](../../../3-archive/2026-12-27d-view-addresses/2-design/interfaces/4-addresses.md) - open when either spec is built second, since its GridFilter holds the same choices
