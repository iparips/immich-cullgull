---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For Culling

## CullAlbum

### getListedPhotos

Test file: src/culling/tests/cull-album.test.ts

```text
all: the year's photos
unpicked: those not kept. picked: those picked. Either also has shownId
```

```text
one photo of each mark
  lists all, the unmarked and the culled, or the picked
the photo shown fails the filter
  is listed among the others
all, with no year, after a mark
  returns the same array as before it
```

## CullState

Test file: src/culling/tests/cull-state.test.ts. The cases on selectAnyGroup go.

### findGroupToOpen

```text
selected ?? holding the photo ?? first starting after it ?? first ?? null
```

```text
a group is selected
  finds it, though the photo is in another
none is selected
  finds the group that holds the photo, though one starts after it
  finds the first group that starts after the photo
  finds the first group when none starts after it
  finds the first group when there is no photo
there are no groups
  finds null
```

### replaceCurrentGroup

```text
empty: drop it and select the next, else replace it
```

```text
the group given is empty
  drops it and selects the next
  selects none after the last group
```

## GroupRest

### buildTrashRequest

Test file: src/culling/tests/group-rest.test.ts. It takes the place of the cases on hasMarks and buildMarksRequest.

```text
trashIds: neither picked nor marked. archiveIds: none. keeperIds: the picks. trashesUnpicked: true
```

```text
a photo of each mark
  trashes the unmarked and the culled, names the pick, and archives nothing
```
