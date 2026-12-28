---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For The Grid

All in src/page/views/grid/tests unless said otherwise.

## GridArrangement

Test file: src/page/hooks/grid/tests/grid-arrangement.test.ts (new)

```text
each setter changes one field and keeps the others
toggleUnpicked: unpicked to all, anything else to unpicked
```

```text
setFilter, setYear, toggleByMonth
  changes its own field, and keeps the other two
toggleUnpicked
  goes to the unpicked from all and from the picked
  goes back to all from the unpicked
```

## GridOpener

Test file: grid-viewing.test.tsx, through AlbumGrid

```text
selected: view them. groupIndex not null: compare it. else: view the focused
compareGroup: nothing while moving. Select the group, then onCompare with its IDs
```

```text
Enter
  opens one selected photo alone, though it is in a selected group
  opens several selected photos together
  opens the selected group when no photo is selected
  opens the group after the focused photo when no group is selected
  opens the focused photo when there are no groups
  does nothing in an empty grid
  does nothing for a group while photos move
F
  does nothing
the labels
  put "(Enter)" on "Open" with one photo selected, on "Compare the 2 selected" with two, and on "Compare group 2" with none
the grid is left, by each of the ways above
  tells onLeave its place before the view opens
```

## GridActions

Test files: album-grid.test.tsx and grid-viewing.test.tsx, through AlbumGrid

```text
buildShortcuts: a list, without F. Enter goes to GridOpener.openWithEnter, G to SelectionActions.group
handleDoubleClick: GridOpener.viewAlone
```

Its keys, clicks and time groups keep their present cases. The new cases are those of GridOpener.

## PhotoCells and MonthHeading

Test file: grid-months.test.tsx (new), through AlbumGrid with stubGridLayout

```text
a heading before each photo that starts a month, spanning the columns
```

```text
grouped by month
  has a heading before each month's first photo, in the order chosen
  has no heading for a month the filter empties
  draws only the headings near the window, in a long album
  passes a heading by with the right arrow, and with the down arrow
  selects a range over a heading with Shift and a click
  does nothing when a heading is clicked
not grouped
  has no heading
every cell and heading
  has the height GridRows gives it
```

## useAlbumGrid

Test file: grid-drawing.test.tsx, through AlbumGrid

```text
first focus = the place's, else the viewed photo's, else the selected group's first
returnPlace is spent once shown
```

```text
a place to return to, and a selected group elsewhere
  shows the place, and leaves the focus there
  goes to the selected group's first photo when "Auto group" changes which photo that is
  stays put when "Auto group" selects a group with the same first photo
a place to return to, then another order
  goes to the first photo of the new order
a viewed photo
  shows that photo, with the focus
```
