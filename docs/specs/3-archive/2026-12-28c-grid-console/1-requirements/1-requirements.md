---
created: 2026-12-28
updated: 2026-12-28
---

# Sort the controls into a console, and show the grid by month

## Motivation

The album grid has up to 12 controls in one wrapping row, in no clear order. Buttons that only mark a photo sit beside buttons that delete. The side-by-side view has the same mix.

There, once a photo is picked, the one delete button takes every photo that is not picked, so the user cannot delete only the culled. It then moves on to the next group, and leaving a group does not return the grid to where the user was.

Some controls are also hard to understand or find. The user could not tell what "Gap in seconds" does, and the shortcuts are listed only in the README. A long album has no landmarks to show which month is on screen.

The user asked for:

- A console at the top right to filter by year and by picked, unpicked, culled or all, to sort, and to group by month under year and month headings.
- Actions there to auto group by time, delete the culled, unpick the selected and archive the selected.
- Top menus when viewing photos that keep planning, carrying out and undoing apart.
- A way to make a photo a favourite, or no longer one, when viewing one photo or comparing several. While comparing, the user sometimes likes a photo better than the present favourite.
- Shift and ? to show the shortcuts, and Enter rather than F to view or compare.

## In Scope

Three parts, each with its own file or section:

- [4-album-grid.md](4-album-grid.md) - the console, the month headings, and what Enter opens
- [5-viewing-photos.md](5-viewing-photos.md) - the top menu, deleting from a group, and leaving it
- The four kinds of action, and the shortcuts, below

### Four Kinds Of Action

Every control that acts on photos belongs to one of four kinds, and each view keeps the kinds visibly apart:

- View: filter, sort and group the photos in the grid. It marks, archives and deletes nothing.
- Plan: mark photos as picked or culled. In the grid, it also opens or compares them, since that is how the user decides. With photos open, it also changes favourites. Side by side, it takes a photo out of the comparison too. It archives and deletes nothing.
- Commit: delete the culled or the unpicked, and archive the open or selected photos at once, per D9. Only these take photos out of the album view.
- Undo: take back the culls, deletes and archives one at a time, the latest first, per D10 and D11.

The page itself makes the kinds clear, so that a user can tell what a button will do before pressing it:

- Each kind is a section with its name showing: "View", "Plan", "Commit" and "Undo". The user chose these names. In the grid, "Metadata" comes before them, with the counts and the shortcuts.
- The sections come in that order and look the same wherever they show.
- Commit buttons look different from Plan buttons, and the ones that delete stand out most.
- Plan and Commit read as two steps.
- There are two ways to plan, and both show: pick the keepers and delete the unpicked, or cull the rejects and delete the culled.
- Commit shows how many photos are marked and waiting, such as "Delete the 7 culled".
- A section that a view has stays in place when there is nothing to act on, with its buttons disabled. With one photo open, only Plan is there.

### Shortcuts And README

- Pressing ? (Shift and /) in any view of an album opens a pane that lists the shortcuts of that view. Pressing ? again, or Escape, closes it.
- Button labels name the keys that work.
- The README matches: its shortcut table, Finishing A Group, The Timeline, Years And Order, and Deleting And Restoring all name buttons that change.

## References

### Task

- src/page/views/grid/grid-toolbar.tsx - open first: it holds every control that moves to the console
- src/page/hooks/grid/drawing/grid-rows.ts - open when adding month headings, since it assumes that every row is full and equally high
- src/page/hooks/use-photo-list.ts - open with it: the up and down arrows move by a fixed number of photos, which fails where a month ends part way along a row
- src/page/views/side-by-side/compare-toolbar.tsx - open when sorting the top menu. The menu for one photo is in src/page/views/photo/photo-toolbar.tsx
- src/page/session/moves/session-photo-mover.ts - open when splitting the delete, since SessionPhotoMover.finishGroup (page session) moves on to the next group. GroupRest (culling), in src/culling/group-rest.ts, chooses which photos go
- src/page/views/album-view.tsx - open when moving the undo button or hiding "Choose another album", since its header holds both
- src/page/hooks/use-screen.ts - open when returning to the same place in the grid
- src/page/hooks/grid/grid-actions.ts - open when changing Enter and F, or adding the unpick

### Project

- [View addresses](../../../3-archive/2026-12-27d-view-addresses/1-requirements/1-requirements.md) - open when either spec is built second. It puts "Show unpicked" in the address and adds a "Delete group" button to the grid. It returns to the photo last viewed, where this spec returns from a group to the same scroll position
- [Moving between groups](../../../3-archive/2026-12-27d-view-addresses/2-design/unit-tests/7-moving-between-groups.md) - open with it: there, deleting the rest opens the next group, which this spec changes
- [Closing a group](../../2026-12-28b-closing-a-group/1-requirements/1-requirements.md) - open when tracing where the two delete buttons came from. This spec replaces it
