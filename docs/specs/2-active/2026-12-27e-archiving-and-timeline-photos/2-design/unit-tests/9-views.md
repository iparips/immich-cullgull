---
created: 2026-12-27
updated: 2026-12-27
---

# View Tests

## Table of Contents

1. [FinishLabel](#finishlabel)
2. [CompareActions](#compareactions)
3. [GroupComparison And SelectionComparison](#groupcomparison-and-selectioncomparison)
4. [ArchiveMarkedButton, ArchiveSelectedButton And MoveButton](#archivemarkedbutton-archiveselectedbutton-and-movebutton)
5. [GridToolbar And AlbumGrid](#gridtoolbar-and-albumgrid)
6. [TrashUnpickedButton](#trashunpickedbutton)
7. [UndoButton](#undobutton)
8. [ArchiveButton, PhotoTile And AlbumCell](#archivebutton-phototile-and-albumcell)

## FinishLabel

### describe

Tests land in src/page/hooks/side-by-side/tests/finish-label.test.ts (new), one case for each row of the table in [3-finishing-a-group.md](../3-finishing-a-group.md), and these:

```text
a pick, and every other photo marked to archive
  reads "Archive the 1 marked"
every photo picked
  reads "Delete the rest (0)"
```

## CompareActions

### findFinishBlocker and finish

Tests land in src/page/views/side-by-side/tests/compare-view.test.tsx.

```text
findFinishBlocker: plan the counts of buildMarksRequest, with a reason of its own without marks
finish: Comparison.finish, unless blocked
```

```text
no marks
  is disabled, even from Shift+D, saying "Pick, cull or archive a photo first"
every photo picked
  is disabled, saying "Nothing to delete or archive"
a cull and no pick
  finishes the group from the button and from Shift+D
a photo marked to archive, no pick, and the trash off
  finishes the group, and the button has no delete class
```

## GroupComparison And SelectionComparison

### finish

```text
GroupComparison: CullSession.finishGroup
SelectionComparison: CullSession.finishPhotos with its photos
```

compare-view.test.tsx covers the first. compare-selection.test.tsx beside it covers the second, where it expects trashRestOf today.

## ArchiveMarkedButton, ArchiveSelectedButton And MoveButton

Tests land in src/page/views/grid/tests/archive-buttons.test.tsx (new). MoveButton is covered through both, and through trash-culled-button.test.tsx.

```text
ArchiveMarkedButton: missing with none marked, or else archiveMarked
ArchiveSelectedButton: missing with none selected, or else archivePhotos with the selected
```

```text
two photos marked to archive
  reads "Archive the 2 marked", and archives the marked when pressed
three photos selected
  reads "Archive the 3 selected", and archives those when pressed
none marked, none selected
  shows neither button
a mark unsaved
  disables both, saying "Saving marks"
```

## GridToolbar And AlbumGrid

Tests stay in src/page/views/grid/tests/album-grid.test.tsx.

```text
photos selected in the grid
  "Archive the 2 selected" archives those two
a photo marked to archive
  its cell reads "To archive"
```

## TrashUnpickedButton

trash-unpicked-button.test.tsx in the same folder expects trashUnpicked in place of trashRestOf, and gains no case.

## UndoButton

Tests land in src/page/views/tests/undo-button.test.tsx, today's undo-trash-button.test.tsx.

```text
missing without a lastMove. Disabled while photos move, or a mark is unsaved
```

```text
only trashed: reads "Undo delete (2)"
only archived: reads "Undo archive (1)"
both: reads "Undo archive and delete (3)"
```

## ArchiveButton, PhotoTile And AlbumCell

photo-view.test.tsx and compare-view.test.tsx expect "To archive" in place of "Archived", and the mark to-archive in place of archived.
