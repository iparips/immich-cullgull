---
created: 2026-12-28
updated: 2026-12-28
---

# Tests Of Making The New Photo

All in the node environment, in src/server/crops/replacing/tests.

## LevelledPhotoMaker.make

Test file: levelled-photo-maker.test.ts (new). It mocks LevelledFile.make.

```text
picture = ImageReader.readWholePicture, or CropRefusal
LevelledFile.make without the tags pick and to-be-deleted
```

```text
returns the file made of the whole picture
Immich has no full-size picture
  throws a CropRefusal that names the setting, and makes no file
```

## NewPhotoRepository

Test file: new-photo-repository.test.ts (new)

### upload

```text
uploads the file with the original's date and favourite
```

### waitUntilRead

```text
poll AssetReader.read for 60 seconds until isReady, then compare the owners
```

```text
returns the details once Immich is ready
Immich is not ready in time
  throws, saying so
another owner than the original's
  throws a CropRefusal
```

### discard

```text
if the trash is on, trash it. On any failure, or with it off, say the photo is still in Immich
```

```text
the trash is on
  trashes the photo, and adds nothing to the message
the trash is off
  trashes nothing, and names the photo
Immich refuses
  names the photo, and throws nothing
```

### requireTrash, trash and read

```text
requireTrash
  throws a CropRefusal when the trash is off
trash
  trashes the photo
read
  returns the photo of the details
```

## DetailsCopier.copy

Test file: details-copier.test.ts (new)

```text
albums = AlbumReader.listAddableOf(original, its owner)
add the new photo to each, set its mark, and mark it looked at if the original is
```

```text
joins every album the user may add to, and returns them
an album has the photo already
  counts as joined
an album refuses the photo
  throws, naming the album
a picked photo
  is picked
a culled photo, and one without a mark
  is set to no mark
the original has been looked at
  marks the new one too, and otherwise not
```
