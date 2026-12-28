---
created: 2026-12-27
updated: 2026-12-28
---

# Tests For Moving Between Groups

## useMissingView

Test file: src/page/views/tests/group-moves.test.tsx (new), through renderAlbum with three groups. The existing tests in closing-a-group.test.tsx and archiving-a-photo.test.tsx stay, and cover the moves that need no address.

```text
something shows: remember its step, and the photos listed around an open photo
what was on screen at this step went: push the next photo, or the grid
anything else went: replace with the grid and the reason
```

```text
going back from a group
  shows the grid with every group, and marks nothing looked at
  shows the group again on going forward
"Next group"
  shows the next group at its own address, one step on
"Next group", then going back
  shows the grid at the grid's address, and says that the group has gone
"Back to the grid", then going back
  shows the grid and the reason, not the next group
"Delete the unpicked" that ends while the group shows
  shows the grid one step on, with no reason
"Delete the unpicked" that ends after going back to the grid and opening a photo
  stays on the photo
the open photo is archived
  shows the next photo at its own address, one step on
the open photo is archived, then going back
  shows the grid, and says that the photo has gone
an address of a deleted photo
  shows the grid and the reason, which goes on opening a photo
a reason shows, then a filter is chosen
  the reason goes
the album cannot be read
  shows its message alone, and keeps the address
```

## PhotoActions

### archivePhoto

Test file: src/page/views/photo/tests/photo-view.test.tsx. The archiving tests there lose onArchived, and expect only that CullSession.archivePhotos was called. Moving to the next photo is covered above and in archiving-a-photo.test.tsx.

## useShownGroup

Test file: src/page/views/tests/group-moves.test.tsx (new)

```text
select the group on screen, again once no photos are moving
```

```text
a reload of the second group's address, then going to the grid without finishing it
  has the second group selected
a group shown by going back while photos move
  is selected once they have moved
```

## GridConsole

Test file: src/page/views/grid/console/tests/grid-console.test.tsx

```text
a notice and a message
  shows both, the notice first
```
