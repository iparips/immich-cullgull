---
created: 2026-12-27
updated: 2026-12-27
---

# Group Tests

## PhotoGroup

### getShownIds

Test file: src/culling/tests/photo-group.test.ts

```text
photoIds not in hiddenIds
```

```text
returns photos in order without the hidden ones
```

### hide

Test file: src/culling/tests/photo-group.test.ts

```text
add to hiddenIds
```

```text
hides the photo and keeps it in the group
```

### showAll

Test file: src/culling/tests/photo-group.test.ts

```text
empty hiddenIds
```

```text
shows every photo
```

### remove

Test file: src/culling/tests/photo-group.test.ts

```text
drop from photoIds and hiddenIds
```

```text
a hidden photo is removed
  drops it from the group and from the hidden ones
```

## TimeGrouper

### group

Test file: src/culling/tests/time-grouper.test.ts

```text
sort by takenAt
start a new group when the gap to the previous photo is over gapSeconds
keep groups of two or more
```

```text
photos exactly the gap apart
  puts them in one group
photos just over the gap apart
  separates them
a run whose ends are further apart than the gap
  keeps it as one group
a photo with no neighbour inside the gap
  leaves it out
photos given out of order
  groups them by time
```

## GroupRest

### buildFromGroup

Test file: src/culling/tests/group-rest.test.ts

```text
photoIds = unpicked in the group, hidden included
hiddenCount = hidden and unpicked; keeperIds = picked in the group
```

```text
an unpicked hidden photo
  includes and counts it
a picked hidden photo
  makes it a keeper and leaves it out of the count
an ungrouped photo
  is in none of them
```

### canBeTrashed

Test file: src/culling/tests/group-rest.test.ts

```text
has a keeper and has photoIds
```

```text
no keeper
  returns false
every photo picked
  returns false
a keeper and an unpicked photo
  returns true
```
