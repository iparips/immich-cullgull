---
created: 2026-12-27
updated: 2026-12-27
---

# Tests For Moving Between Groups

## useMissingView

Test file: src/page/views/tests/group-moves.test.tsx (new), rendering App with three groups

```text
nothing missing: remember the group on screen, or none
the group on screen went: push the selected group, or the grid
anything else went: replace with the grid and the reason
```

```text
going back from a group
  shows the grid with every group, and marks nothing looked at
  shows the group again on going forward
"Next group"
  shows the next group at its own address, one step on
  shows the grid after the last
"Next group", then going back
  shows the grid at the grid's address, and says that the group has gone
"Back to the grid", then going back
  shows the grid and the reason, not the next group
"Delete the rest" that ends while the group shows
  shows the next group
"Delete the rest" that ends after going back to the grid
  stays on the grid
the last photo is ungrouped
  shows the grid, with no reason
an address of a deleted photo
  shows the grid and the reason, which goes on opening a photo
the album cannot be read
  shows its message alone, and keeps the address
```

## useShownGroup

Test file: src/page/views/tests/group-moves.test.tsx (new)

```text
select the group on screen, again once nothing is moving to or from the trash
```

```text
a reload of the second group's address, then going to the grid without finishing it
  has the second group selected
a group opened while photos move to the trash
  is selected once they have moved
```
