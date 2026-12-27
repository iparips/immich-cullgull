---
created: 2026-12-27
updated: 2026-12-27
---

# Album And Review Tests

## CullAlbum

### getUnculledPhotos

Test file: src/culling/tests/cull-album.test.ts

```text
not a video, not picked, not looked at
```

```text
leaves out videos, picks and looked-at photos
```

### getUnpickedIds

Test file: src/culling/tests/cull-album.test.ts

```text
every photo not picked
```

```text
includes videos and looked-at photos
```

### setPicked

Test file: src/culling/tests/cull-album.test.ts

```text
add to or drop from pickedIds
```

```text
picking
  adds the photo
unpicking
  drops it
```

### markLookedAt

Test file: src/culling/tests/cull-album.test.ts

```text
add to lookedAtIds
```

```text
keeps the earlier ones and adds these
```

### remove

Test file: src/culling/tests/cull-album.test.ts

```text
drop from photos and pickedIds
```

```text
drops the photos and any picks on them
```

## RestSelection

### toggle

Test file: src/culling/tests/rest-selection.test.ts

```text
add to or drop from leftOutIds
```

```text
a selected photo
  leaves it out
a left-out photo
  selects it again
```

### getSelectedIds

Test file: src/culling/tests/rest-selection.test.ts

```text
photoIds not left out
```

```text
returns the photos not left out
```

### getSelectedIdsInOtherAlbums

Test file: src/culling/tests/rest-selection.test.ts

```text
selected and in names
```

```text
leaves out photos in no other album, and photos taken out of the selection
```
