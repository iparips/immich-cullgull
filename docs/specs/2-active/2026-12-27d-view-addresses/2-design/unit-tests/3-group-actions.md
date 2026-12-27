---
created: 2026-12-27
updated: 2026-12-27
---

# Group Action Tests

## GroupMover.moveOn and SessionTrasher.trashRestOfGroup

Test file: src/page/hooks/tests/use-cull-session.test.ts for the existing tests, and kept-groups.test.ts (new) beside it for the new cases, as the first is near ESLint's limit. Each existing call passes the id of the group it means. The two cases with no group selected become cases of an id that has gone.

```text
no such group, or photos are moving to or from the trash: do nothing
otherwise as today, for the group named
```

```text
the group named is not the selected one
  moveOn sends the named group's photos as looked at
  trashRestOfGroup sends the named group's unpicked photos
the id has gone
  neither sends anything
```

## GroupComparison

Test file: src/page/views/side-by-side/tests/compare-view.test.tsx. The existing tests of "Next group", "Delete the rest" and "Ungroup" also expect the group's id. No case is added.

## GridActions.compareGroup

Test file: src/page/views/grid/tests/grid-viewing.test.tsx, and both "comparing" tests of album-grid.test.tsx, which expect the id and no change to the session

```text
none, or photos are moving: do nothing
onCompare(the selected group's id, or the first's)
```

```text
the second of two groups is selected
  the button passes on its id
no group is selected
  Enter passes on the first group's id, and changes nothing in the session
```

## GridActions.handleClick, through selectGroupOf

Test file: src/page/views/grid/tests/album-grid.test.tsx. The existing test "selects a photo's group from its label" gives its two groups an id each. No case is added.

## GridActions.deleteGroups and DeleteGroupButton

Test file: src/page/views/grid/tests/delete-group-button.test.tsx (new), rendering AlbumGrid

```text
label and disabled from the number of groups the selected photos are in
press: session.update(deleteGroupsOf(selected photos))
```

```text
no photo selected
  is disabled
a selected photo in no group
  is disabled
a selected photo in a group
  says that the photos are kept, and lacks the delete class
  deletes that group, sends nothing to be trashed, and keeps the photo selected
photos of two groups selected
  says "Delete 2 groups, keep photos"
```

## PhotoActions.viewGroup

Test file: src/page/views/photo/tests/photo-view.test.tsx. The existing test expects onCompare to get the group's id, in place of the session's change.
