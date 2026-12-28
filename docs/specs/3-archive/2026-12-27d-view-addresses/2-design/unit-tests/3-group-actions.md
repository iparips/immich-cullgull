---
created: 2026-12-27
updated: 2026-12-28
---

# Group Action Tests

## Table of Contents

1. [GroupMover](#groupmover)
2. [SessionPhotoMover](#sessionphotomover)
3. [GroupComparison](#groupcomparison)
4. [GroupOpener](#groupopener)
5. [GridActions](#gridactions)
6. [SelectionActions](#selectionactions)

## GroupMover

### moveOn

Test file: src/page/hooks/tests/use-cull-session.test.ts for the existing tests, which pass the ID of the group they mean. "sends nothing when no group is selected" becomes the case of an ID that has gone. The new case goes in src/page/hooks/tests/kept-groups.test.ts (new).

```text
no such group, or photos are moving: do nothing
otherwise as today, for the group named
```

```text
the group named is not the selected one
  sends the named group's photos as looked at
the ID has gone
  sends nothing
```

## SessionPhotoMover

### trashGroupUnpicked

Test file: src/page/session/moves/tests/session-photo-mover.test.ts for the existing tests, which pass the ID of the group they mean, as does the one in src/page/session/albums/tests/session-album-adder.test.ts. That first file is near ESLint's limit of 240 lines, so new cases go in kept-groups.test.ts.

```text
no such group: do nothing
otherwise as today, for the group named
```

```text
the group named is not the selected one
  sends the named group's unpicked photos, and drops that group
the ID has gone
  sends nothing
```

## GroupComparison

Test file: src/page/hooks/side-by-side/tests/group-comparison.test.ts. Its cases expect the next group's ID, and CullSession.moveOn called with this group's. The tests of src/page/views/side-by-side/tests/compare-view.test.tsx that delete or finish a group expect its ID too. No case is added.

## GroupOpener

### open, through GridOpener.compareGroup and PhotoActions.viewGroup

Test files: src/page/views/grid/tests/grid-viewing.test.tsx, the "comparing" tests of album-grid.test.tsx beside it, and src/page/views/photo/tests/photo-view.test.tsx. In step 1 of the build they expect the ID. From step 5 they expect no change to the session.

```text
no group, or photos are moving: do nothing
onCompare(the group's ID)
```

```text
the second of two groups is selected
  the button passes on its ID
a photo in a group is open
  Enter passes on that group's ID
```

## GridActions

### handleClick, through selectGroupOf

Test file: src/page/views/grid/tests/album-grid.test.tsx. The existing test "selects a photo's group from its label" covers it. No case is added.

## SelectionActions

### countGroups and deleteGroups, through DeleteGroupButton

Test file: src/page/views/grid/console/tests/delete-group-button.test.tsx (new), rendering AlbumGrid

```text
label and disabled from countGroups
press: session.update(deleteGroupsOf(selected photos))
```

```text
no photo selected
  is disabled
a selected photo in no group
  is disabled
a selected photo in a group
  says that the photos are kept
  deletes that group, sends nothing to be trashed, and keeps the photo selected
photos of two groups selected
  says "Delete 2 groups, keep photos"
```
