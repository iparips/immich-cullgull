---
created: 2026-12-28
updated: 2026-12-28
---

# Coverage: Groups

## CullState

### findGroup, findGroupsOf and selectGroup

```text
[y] the group with that ID, or null
[y] each group once, or none
[y] selecting a group that has gone changes nothing
```

- groups-by-id.test.ts and cull-state.test.ts

Gaps: none.

### moveOn, replaceGroup and deleteGroupsOf

```text
[y] the selected group goes: the one after it is selected, or none after the last
[y] another group is selected: it stays selected
[y] none is selected: the one after it is
[y] a group left empty goes, with no photo marked looked at
[y] deleted groups go, with no photo marked looked at
[y] the group has gone: nothing changes
```

- groups-by-id.test.ts, and cull-state.test.ts, whose case of another group selected this review corrected

Gaps: none.

## PhotoGroup

### build and remove

```text
[y] a new ID for each group built
[y] remove keeps the ID
```

- photo-group.test.ts

Gaps: none.

## GroupMover, SessionPhotoMover, GroupComparison and GroupOpener

### Acting on the group named

```text
[y] the group named is not the selected one: acts on the one named
[y] the group has gone: sends nothing
[y] photos are moving: nothing opens or moves on
[i] openNext shows the next group before finishing this one
```

- kept-groups.test.ts, use-cull-session.test.ts, session-photo-mover.test.ts and group-comparison.test.ts

Gaps: the order in GroupComparison.openNext (page), under Gaps in [1-index.md](1-index.md#gaps).

## GroupRepository

### read and save

```text
[y] nothing usable is stored, or the browser refuses: no groups
[y] no groups left: the entry is removed
[y] the same text as last time, or the album is closed: nothing written
[y] the browser refuses: false, then true for the same groups
```

- group-repository.test.ts

Gaps: none.

## CullSessionRepository

### openAlbum and change

```text
[y] stored groups are trimmed, sorted and passed on, with none selected
[y] a change to the groups is stored
[i] the album was not read: nothing is stored
[y] the browser refuses: the message says so once
```

- kept-groups.test.ts

Gaps: the check for an album not read, under Gaps in [1-index.md](1-index.md#gaps).

## DeleteGroupButton and SelectionActions

### countGroups and deleteGroups

```text
[y] no group among the selected photos: disabled
[y] one group: deleted, with the selection kept and nothing trashed
[y] several groups: the label counts them
```

- delete-group-button.test.tsx

Gaps: none.
