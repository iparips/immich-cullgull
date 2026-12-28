---
created: 2026-12-28
updated: 2026-12-28
---

# Tests Of Replacing The Original

All in the node environment, in src/server/crops/replacing/tests.

## OriginalRetirer

Test file: original-retirer.test.ts (new)

### retire

```text
ArchiveRepository.retire
  no answer: read the original. Archived: go on. Not: throw. Unreadable: throw UnknownOutcome
MarkRepository.setMark(none), then AlbumWriter.removePhotos for every album, collecting failures
```

```text
archives it before anything else, then takes off its mark and takes it out of each album
Immich refuses to archive it
  throws, and changes nothing more
no answer to archiving
  goes on when the original is archived
  throws when it is not
  throws UnknownOutcome when it cannot be read
the mark cannot be taken off
  still takes it out of the albums, and returns why
one album fails
  still takes it out of the others, and names the one that failed
```

### reinstate

```text
add it to each album, collecting those that answer 400 or 404, then MarkRepository.setMark,
then ArchiveRepository.reinstate
```

```text
puts back the albums and the mark before it leaves the archive
an album is gone
  goes on, and returns its name
a permission is missing
  throws, and leaves it in the archive
the mark is refused
  throws, and leaves it in the archive
```

## PhotoReplacer

Test file: photo-replacer.test.ts (new)

### save

```text
photo = LevelledPhotoMaker.make, id = NewPhotoRepository.upload
try NewPhotoRepository.waitUntilRead, DetailsCopier.copy, OriginalRetirer.retire
  on UnknownOutcome: throw a CropRefusal that names the new photo
  on any other failure: NewPhotoRepository.discard, then throw, with what it says added as a CropRefusal
return the new photo, what undoes it, and the failure from OriginalRetirer.retire
```

```text
returns the new photo with the original's albums, favourite and mark to undo
changes the original only once the new photo has its albums and marks
the picture cannot be made, or the upload fails
  throws, and discards nothing
waiting, copying or archiving fails
  discards the new photo, and throws the same reason
  adds that the photo is still in Immich when discarding fails
whether the original was archived is unknown
  throws a CropRefusal, keeps the new photo, and says that it is still in Immich
the original is archived but not tidied up
  returns the new photo with the failure
```

### undo

```text
NewPhotoRepository.requireTrash, OriginalRetirer.reinstate, trash the new photo, read the original
```

```text
brings the original back, then trashes the new photo, and returns the original
the trash is off
  throws, and changes nothing
the original cannot be brought back
  throws, and keeps the new photo
an album is gone
  returns the original, naming the album
the new photo cannot be trashed
  returns the original, saying the new photo stays
```
