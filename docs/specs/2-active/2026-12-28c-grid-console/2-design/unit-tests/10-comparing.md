---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For Comparing

## MoveAction and MoveActionFactory

Test file: src/page/hooks/move-actions/tests/move-action-factory.test.ts (new)

```text
label: verb, the count when above 0, noun, then labelEnd
blocker: MoveBlocker.findReason, with "Pick a photo to keep first" for the unpicked without a pick when needsPick is given
run: nothing while blocked
findBlockerToShow: the first blocker with a count above 0
```

```text
one builder at a time
  counts and labels its photos, and says whether it deletes
  leaves the number out at 0
buildTrashUnpicked
  counts the culled too
  is blocked with no pick when needsPick is given, saying so
run
  acts once when nothing blocks it
  does nothing while blocked
findBlockerToShow
  passes over a button with no photos
  is null when nothing with photos is blocked
```

MoveBlocker's own reasons stay covered by move-blocker.test.ts.

## CompareActions and CompareToolbar

Test file: src/page/views/side-by-side/tests/compare-view.test.tsx

```text
Shift+D runs the unpicked action. The other two pass the compared photos
Escape and the back button: Comparison.leave, then onClose
```

```text
a group with one pick, two culled and one unmarked
  offers "Delete the 3 unpicked (Shift+D)" and "Delete the 2 culled (Shift+X)"
  deletes the unpicked from the button and with Shift+D
  deletes the culled among its own photos
a photo with the focus
  is archived with Shift+A, the menu's button and its own
no pick
  deletes the whole group on Shift+D
a pick in the menu
  toggles the focused photo's mark, and shows it pressed
no photo left in view
  disables the Plan buttons
something to undo
  undoes it from the Undo section
```

The cases on culling, ungrouping and leaving stay.

## GroupComparison and SelectionComparison

Test files: src/page/hooks/side-by-side/tests/group-comparison.test.ts (new), and compare-selection.test.tsx for the other

```text
leave: CullSession.moveOn for a group, nothing for a selection
openNext: nothing while moving. onOpenNext with the next group's IDs if any, then CullSession.moveOn
SelectionComparison.trashUnpicked: onClose when CullSession.trashUnpicked answers true
```

```text
GroupComparison.openNext
  passes on the next group's photos, then moves on
  passes nothing on after the last group, and moves on
  does nothing while photos move
GroupComparison.leave
  moves on, and passes nothing on
SelectionComparison.leave
  marks no group looked at
SelectionComparison.trashUnpicked
  closes the view once all have moved
  stays when a photo was kept
```
