---
created: 2026-12-28
updated: 2026-12-28
---

# Delete from a group in two ways, and return to the same place

## Motivation

A group is a set of similar photos shown side by side. With a photo picked, its one delete button, "Delete the rest (3, 1 culled)", takes every photo that is not picked, so the user cannot delete only the culled.

Deleting also moves straight on to the next group. Leaving a group shows the grid at the next group, not where the user was.

## In Scope

- When a group holds culled photos, "Delete the rest" becomes two buttons: "Delete the unpicked" and "Delete the culled". Each says how many photos it takes.
- When it holds none, only "Delete the unpicked" shows.
- An action that closes a group returns to the album grid, scrolled to where it was when the group was opened. Today a delete opens the next group instead.
- "Back to the grid" returns to that same place too.
- The "Choose another album" link does not show in the group view.
- The README's text on finishing a group matches.

Three details are open in [2-decisions.md](2-decisions.md): whether "Delete the unpicked" takes the culled, whether "Delete the culled" closes the group, and what "Next group" does.

## References

### Task

- src/page/hooks/side-by-side/compare-actions.ts - open first: it holds what each button and key in the group view does. The button is in src/page/views/side-by-side/compare-toolbar.tsx, and its label in finish-label.ts beside the actions
- src/culling/group-rest.ts - open when splitting the delete, since it chooses which photos go
- src/page/session/moves/session-photo-mover.ts - open when changing what follows a delete, since SessionPhotoMover.finishGroup moves on to the next group
- src/page/hooks/use-screen.ts - open when returning to the grid. The grid then starts at the selected group, which src/page/hooks/grid/use-album-grid.ts decides
- src/page/views/album-view.tsx - open when hiding the link

### Project

- [View addresses](../../../3-archive/2026-12-27d-view-addresses/2-design/2-design.md) - open when either spec is built second: that design opens the next group after "Delete the rest", which this spec changes
- [Lightroom shortcuts](../../2026-12-28-lightroom-shortcuts/2-design/4-changed-files.md) - open with it: that spec edits the same toolbar and actions
