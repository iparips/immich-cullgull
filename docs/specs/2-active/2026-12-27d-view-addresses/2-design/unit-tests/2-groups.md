---
created: 2026-12-27
updated: 2026-12-28
---

# Group Tests

## PhotoGroup

### build

Test file: src/culling/tests/photo-group.test.ts

```text
new PhotoGroup(photoIds, isMadeByHand, a random UUID)
```

```text
gives two groups of the same photos different ids
```

### remove

Test file: the same. It keeps the id, which the existing test also expects.

## TimeGrouper.group

Test file: src/culling/tests/time-grouper.test.ts. Its tests compare photoIds and isMadeByHand, and no case is added.

## CullState

CullState.selectGroup and CullState.moveOn stay in src/culling/tests/cull-state.test.ts. The rest go in src/culling/tests/groups-by-id.test.ts (new), as the first nears ESLint's limit of 240 lines. CullState.groupByTime and CullState.groupByHand change only in calling PhotoGroup.build, so their tests compare photoIds. The tests of replaceCurrentGroup move with the method, renamed.

### findGroup and selectGroup

```text
findGroup: the group with this id, or null
selectGroup: currentIndex = that group's place, or this state when there is none
```

```text
findGroup
  returns the group with that id
  returns null when it has gone
selectGroup
  selects the group with that id
  changes nothing when it has gone
```

### findGroupsOf

```text
every group holding one of the photos
```

```text
two photos in one group and one in another
  returns each group once
photos in no group
  returns none
```

### moveOn

```text
no such group: this
mark its photos looked at, drop it
another group is selected: keep it selected
otherwise select the group after it, or none
```

```text
the selected group, with more after it
  marks its photos looked at, and selects the next
the last group
  selects none, though an earlier one is left
another group is selected
  keeps that one selected
no group is selected
  selects the one after it
a photo was ungrouped from it
  leaves that photo not looked at
the group has gone
  changes nothing
```

### replaceGroup

```text
swap the group with the same id
now empty: drop it, and select as CullState.moveOn does
```

```text
two groups
  changes only the one with that id
its last photo was taken out
  drops it, selects the next, and marks nothing looked at
its last photo was taken out, and it was the last group
  selects none
the group has gone
  changes nothing
```

### deleteGroupsOf

```text
drop CullState.findGroupsOf(photoIds)
keep the selected group selected, or select none when it was dropped
```

```text
photos of two groups out of three
  drops both, and marks none of their photos looked at
another group is selected
  keeps it selected at its new place
the selected one
  selects none
```
