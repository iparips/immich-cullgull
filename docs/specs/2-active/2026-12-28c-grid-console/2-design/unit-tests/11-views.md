---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For One Photo And The Album View

## PhotoToolbar, PhotoView and PhotoTile

Test file: src/page/views/photo/tests/photo-view.test.tsx

```text
Plan only, in the menu. No buttons on the photo
```

```text
one photo
  has Plan, Act and Undo
  marks the photo from each button, and shows its mark pressed
  has no Pick, Cull or Archive button under the photo
archiving the open photo
  shows the next, the previous after the last, or the grid when none is left
  stays at a photo moved to before Immich answers, and at one that Immich refused
```

photo-tile.test.tsx passes hasMarkButtons, and gains one case without them.

## PhotoActions

Test file: src/page/views/photo/tests/photo-view.test.tsx

```text
toggleMark(mark): CullSession.toggleMark for the open photo
viewGroup: select the group, then onCompare with its IDs
buildShortcuts: the same keys, as a list
```

```text
Enter and the group's button
  pass on the IDs of the photo's group
```

The present cases on the keys stay.

## UndoButton

Test file: src/page/views/sections/tests/undo-button.test.tsx, moved

```text
nothing to undo
  is disabled, and reads "Undo delete or archive"
```

It replaces the case where the button is missing.

## useScreen and AlbumView

Test file: src/page/views/tests/album-view.test.tsx, and closing-a-group.test.tsx (new) for the cases on closing

```text
a group is open while the current one shares a photo with the IDs it opened with
returnPlace: null after one photo, else the grid's place with the IDs last compared
```

```text
two groups, the first open
  "Delete the unpicked" shows the grid, with the second selected and not opened
  "Delete the culled" stays on the group while a photo is left
  "Delete the culled" shows the grid once none is left
  "Next group" opens the second, and shows the grid after the last
  ungrouping the last photo shows the grid
a far-down group with stubGridLayout, opened from off screen
  closing it draws its photos in the grid
"Next group" to a far-down group
  going back draws that group's photos, not the first group's
a group opened from one photo
  going back to the grid draws the group
photos compared without a group
  going back leaves the grid scrolled as it was
  a delete that finishes after others were opened leaves those open
a group closed, then its pick grouped by hand and that group selected
  stays on the grid
the header
  has the link to other albums in the grid and for one photo, but not side by side
  never has an undo button
the message
  shows above one photo and side by side, and in the console in the grid
```
