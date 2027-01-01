---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: Reading and Keeping the Album

## Table of Contents

1. [GroupReader.readGroups and AlbumSorter.sort](#groupreaderreadgroups-and-albumsortersort)
2. [GroupTagger](#grouptagger)
3. [AlbumPhotoRepository](#albumphotorepository)
4. [LoosePhotoReader.listPhotos](#loosephotoreaderlistphotos)
5. [PostRepository.savePost](#postrepositorysavepost)
6. [AlbumImporter](#albumimporter)
7. [GroupRefresher.choose and refresh](#grouprefresherchoose-and-refresh)

## GroupReader.readGroups and AlbumSorter.sort

Test file: src/posting/immich/tests/group-reader.test.ts

```text
returns every photo of the album, oldest first, tagged or not
leaves a video out of the photos
```

## GroupTagger

Test file: src/posting/immich/tests/group-tagger.test.ts, over aFakeSender

```text
tag
  makes the tag, puts it on the photos, and returns what changed
  the tag is made and tagging fails: throws that ImmichError
untag
  takes off the tag with exactly that name, and leaves one below it
  Immich has no such tag: sends nothing more, and returns no change
untagWithTagsBelow
  takes off the tag and two below it, and leaves one whose name only starts the same
```

The last name is cullgull/2026-12/trams-at-night, beside cullgull/2026-12/trams.

## AlbumPhotoRepository

Test file: src/posting/groups/tests/album-photo-repository.test.ts

```text
save, then listPhotos: returns the photos whole, in the order given
save again: leaves none of those before
findPhoto: returns the photo, or null for one never saved
```

## LoosePhotoReader.listPhotos

Test file: src/posting/groups/tests/loose-photo-reader.test.ts

```text
leaves out a photo in a group
keeps a photo whose group no longer holds it
```

## PostRepository.savePost

Test file: src/posting/groups/tests/post-repository.test.ts

```text
new tag: returns an ID, and listPosts leaves the post out until a photo is found
tag used before: returns the same ID, with its caption and the new title
no title: the post has none
saveFound afterwards: keeps the title, also under a renamed tag
```

## AlbumImporter

Test file: src/posting/groups/tests/album-importer.test.ts

### importAlbum and importChosen

```text
saves the groups, the album's photos, the strays, the choice and the time
Immich fails: throws, and keeps everything as it was
no album chosen: importChosen throws PostingRefusal
second import starts while the first reads: waits for it
```

The cases of group-refresher.test.ts on the choice, the time and a failing Immich move here.

### importAfter

```pseudocode
in turn with every other import:
  try the change, and keep an ImmichError
  try to read the chosen album, and keep whether it worked
  return the change, the error and whether it was read
```

```text
change works: returns it, and the album is read after it
change fails with ImmichError: returns the error and an empty change, and the album is still read
change fails otherwise: throws, and the album is not read
album cannot be read: returns the change, with isAlbumRead false
both fail: returns the change's error, with isAlbumRead false
```

## GroupRefresher.choose and refresh

Test file: src/posting/groups/tests/group-refresher.test.ts, with a mock AlbumImporter

```text
returns the counts of what was imported, and the error of the limits
import fails: throws, and the limits are not read
```
