---
created: 2026-12-27
updated: 2026-12-27
---

# Archive photos, and cull the whole timeline

## Motivation

The page opened one album at a time, from a list with no filter and a fixed order. Photos that were never put in an album could not be culled at all.

Pick and cull were also the only two choices. A photo worth keeping, but not worth seeing in Immich's timeline, fitted neither.

## In Scope

The list of albums, the timeline, and the year and order are built already. Archiving is built in an earlier form, which this section replaces.

### The list of albums

- A text field filters the albums by name, ignoring case.
- A sort order: newest or oldest album, name in either direction, most or fewest photos. It starts at newest first.

### The timeline

- A button above the list opens the same photos that Immich shows at its /photos page, in an album or not, per D1 in [the decisions](decisions/1-index.md).
- They are grouped, compared, picked and culled as an album's photos are.
- The grid has no "Delete the unpicked" here, per D5. Photos are deleted with "Delete the rest" in a group, or by culling them and pressing "Delete the culled".
- Each photo names the albums it is in, as in an album's view.

### Year and order

These work in every album, and matter most for the timeline, which can hold a whole library.

- A list of years, each with its number of photos. Choosing one shows only that year's photos.
- "Group by time" and "Delete the unpicked" keep to the chosen year. "Delete the culled" takes every culled photo, whatever the year.
- The photos show oldest or newest first, and groups are numbered in the same order.

### Archiving

When comparing photos, or viewing one, per D2:

- An Archive button beside Pick and Cull marks a photo for archiving, as Shift+A does. Pressing it again takes the mark off.
- The mark alone archives nothing.
- A photo has one mark at most: pick, cull or archive.
- One button finishes a group, and says what it will do and to how many photos. The table in D4 lists every case.
- With a pick, it keeps the picks, archives the photos marked for archiving and deletes the rest.
- Without a pick, it deletes only the culled and archives only the marked. Photos with no mark stay.
- Whichever it does, the group is finished and the next one shows.
- When every photo is picked there is nothing to do, so the button is disabled and "Next group" moves on, as today.
- The mark is saved in Immich as the tag "to-be-archived", per D6, so it is still there after a reload.

In the grid, per D2:

- A button archives all the selected photos at once.
- Another button archives every photo marked for archiving, whatever the year, as "Delete the culled" deletes the culled.
- Archived photos leave the grid. They lose a cull or a mark for archiving, and keep a pick.
- "Delete the unpicked" spares a photo marked for archiving. "Show unpicked" and "Group by time" leave it out, as they do a pick.

In both:

- A cull is saved as the tag "to-be-deleted", in place of "cull".
- One undo button takes back the last action, whether it deleted, archived or did both. Every photo returns as it was, its mark included.
- A photo that is already archived is not shown, in an album or in the timeline, per D3. No delete reaches it.
- Archiving needs one more permission on the Immich API key, asset.update. The README says so.

## References

### Task

- src/server/mark-repository.ts - open first: it decides what a photo's mark is, and what changing it does in Immich
- src/server/rest-trasher.ts - open when changing what a delete leaves alone
- src/page/session/session-trasher.ts - open when finishing a group or undoing it, since it sends the delete and the restore
- src/page/hooks/side-by-side/compare-actions.ts - open when changing the button that finishes a group
- src/culling/group-rest.ts - open with it: it works out which photos that button takes

### Project

- [View addresses](../../../3-archive/2026-12-27d-view-addresses/1-requirements/1-requirements.md) - open when giving the timeline an address. That design still describes this view as "Photos not in an album"
