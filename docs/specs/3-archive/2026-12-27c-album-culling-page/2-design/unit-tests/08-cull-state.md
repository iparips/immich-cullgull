---
created: 2026-12-27
updated: 2026-12-27
---

# Cull State Tests

## CullState

### groupByTime

Test file: src/culling/tests/cull-state.test.ts

```text
keep groups made by hand
group the other unculled photos by time; order groups by first photo
select the first group, or null
```

```text
nothing culled yet
  groups by time and selects the first group
an earlier time group
  replaces it
a group made by hand
  keeps it, and offers its photos in no other group
an ungrouped photo
  can be grouped again
no photos close together
  has no groups and selects none
```

### groupByHand

Test file: src/culling/tests/cull-state.test.ts

```text
take photoIds out of other groups, drop groups left under two
add the new group and select it
```

```text
photos already in another group
  moves them to the new one
the other group is left with one photo
  drops it
fewer than two photos, or a video among them
  leaves videos out, and makes no group from fewer than two
```

### selectGroup

Test file: src/culling/tests/cull-state.test.ts

```text
currentIndex = index
```

```text
selects that group
```

### moveOn

Test file: src/culling/tests/cull-state.test.ts

```text
mark the current group's photos looked at, drop the group, select the next
```

```text
more groups follow
  marks hidden and shown photos looked at, and selects the next
the last group
  selects none
a photo was ungrouped from it
  leaves that photo not looked at
```

### replaceCurrentGroup

Test file: src/culling/tests/cull-state.test.ts

```text
swap the current group
```

```text
changes only the current group
```

### replaceAlbum

Test file: src/culling/tests/cull-state.test.ts

```text
keep only photos still in the album in each group
drop empty groups
```

```text
a grouped photo has gone from the album
  drops it from its group
a whole group has gone
  drops the group and keeps the same group selected
```

### getCurrentGroup

Test file: src/culling/tests/cull-state.test.ts

```text
groups[currentIndex] or null
```

```text
none selected
  returns null
```
