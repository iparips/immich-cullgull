---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For The Console

All in src/page/views/grid/console/tests.

## SelectionActions

Test file: plan-selected-section.test.tsx (new), through AlbumGrid

```text
pick: those not picked. cull: those not culled. unpick: those picked. The selection stays
```

```text
two photos selected, one of them picked
  "Pick the 2 selected" picks the other alone
  "Unpick the 2 selected" unpicks the picked one alone
  "Cull the 2 selected (X)" culls both, and both stay selected
every selected photo is picked
  disables the pick button
one photo selected
  leaves "(X)" out of the cull button
none selected
  shows all three disabled, with no number
```

SelectionActions.group is covered by the present cases on grouping.

## GridConsole

Test file: grid-console.test.tsx (new)

```text
sections in order, each always there
```

```text
nothing marked, selected or moved
  has Arrange, Plan, Carry out and Undo, in that order
  has every Carry out and Undo button, disabled
photos culled
  "Delete the 2 culled" passes every photo in the album, though a year is chosen
photos marked to archive
  "Archive the 1 marked" passes every photo in the album
a year is chosen
  "Delete the 4 unpicked of 2024" passes that year's photos alone
the timeline
  has no button to delete the unpicked
a mark is being saved
  says so once under Carry out
the session has a message
  shows it as an alert
```

It replaces archive-buttons.test.tsx, trash-culled-button.test.tsx and trash-unpicked-button.test.tsx, whose other cases move here. list-controls.test.tsx moves to the same folder.

## ArrangeSection

Test file: arrange-section.test.tsx (new)

```text
All, Unpicked, Picked
  shows the current one pressed, and passes on the one clicked
"Group by month"
  is pressed while on, and passes on the change
the gap field
  groups by the seconds typed, from "Auto group (A)"
```
