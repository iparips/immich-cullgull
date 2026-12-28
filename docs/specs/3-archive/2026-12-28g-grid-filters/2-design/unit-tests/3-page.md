---
created: 2026-12-28
updated: 2026-12-28
---

# Unit Tests: The Page

## Table of Contents

1. [GridArrangement](#gridarrangement)
2. [GridActions](#gridactions)
3. [useAlbumGrid And AlbumGrid](#usealbumgrid-and-albumgrid)
4. [ChoiceSelect](#choiceselect)
5. [FilterControls](#filtercontrols)
6. [ViewSection](#viewsection)
7. [GridConsole](#gridconsole)
8. [AlbumView](#albumview)

## GridArrangement

### start, setFilter, toggleByMonth

Test file: src/page/hooks/grid/tests/grid-arrangement.test.ts

```text
start
  shows every photo, by month for the timeline alone
setFilter
  changes the filter alone
toggleByMonth
  changes the grouping alone
```

The cases for GridArrangement.setYear and GridArrangement.toggleUnpicked go.

## GridActions

### buildShortcuts

Test file: src/page/views/grid/tests/grid-viewing.test.tsx

The test "lists the unpicked alone, and goes back to all with R" keeps its first half and loses R.

## useAlbumGrid And AlbumGrid

### useListing, buildArranging, and the key of PhotoCells

They only read the year from its new place. These existing tests cover them, and change only in how they build a GridArrangement:

- src/page/views/grid/tests/grid-viewing.test.tsx - the photos listed under a filter
- src/page/views/tests/album-view.test.tsx - choosing a year

## ChoiceSelect

Test file: src/page/views/grid/console/tests/choice-select.test.tsx (new)

```text
a choice made after a pointer press
  passes on the value, and gives up the focus
a choice made after a key, though a pointer press came before it
  passes on the value, and keeps the focus
```

## FilterControls

Test file: src/page/views/grid/console/tests/filter-controls.test.tsx (new)

```text
the year
  offers each year with its count, the latest first
  passes on the year chosen, and null for all years
  still offers the year shown once it has no photos left
the marks
  offers the six in order, and passes on the one chosen with the year and orientation kept
the orientation
  passes on the one chosen, and null for all orientations
```

## ViewSection

Test file: src/page/views/grid/console/tests/view-section.test.tsx

```text
its blocks
  come in the order Filter, Sort, Group
the filter
  passes on an arrangement with the new filter and the same grouping
the order
  passes on the one chosen
```

The test of the pressed filter button goes. Those of "Group by month" and "Auto group (A)" stay.

## GridConsole

### buildMoveActions

Test file: src/page/views/grid/console/tests/grid-console.test.tsx

```text
the orientation hides some of the unpicked
  ends the delete's label with the count hidden, after the year
  still deletes them all
the filter hides none
  leaves the label as it is
```

The last case is covered by the test "deletes the unpicked of the year chosen alone".

## AlbumView

Test file: src/page/views/tests/album-view.test.tsx

The test "keeps showing only the unpicked after a photo is viewed, until all are asked for" chooses from the "Photos to show" dropdown. It already covers the filter reaching the view of one photo.
