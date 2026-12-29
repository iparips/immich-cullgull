---
created: 2026-12-29
updated: 2026-12-29
---

# Unit Tests: The New Classes

The classes are AddableAlbumReader, OtherAlbumsReader and WholePictureReader (Immich, new), PageFileReader (Server, new) and AlbumReadersFactory (Wiring, new).

## AddableAlbumReader

### AddableAlbumReader.listAddable

Tests: src/immich/albums/tests/addable-album-reader.test.ts (new). The cases, anAlbum, anAlbumWith, Role and DATES come from album-reader.test.ts.

```text
owned = GET albums with isOwned=true; shared = GET albums with isOwned=false
return owned + the shared ones the user may add to
```

```text
returns the owned and the shared albums with their dates and photo counts
returns an owned album when its other member is a viewer
returns a shared album when the user is an editor and another a viewer
leaves out a shared album when the user is a viewer and another an editor
goes by whether any member is an editor when the user owns no album
```

### AddableAlbumReader.listAddableOf

Tests: the same file.

```text
return the albums holding the photo that the user may add to, as ID and name
```

```text
returns the user's albums and those they may edit, and no other
```

## OtherAlbumsReader

### OtherAlbumsReader.readOtherAlbums

Tests: src/immich/albums/tests/other-albums-reader.test.ts (new). The cases come from album-reader.test.ts, with a copy of anAlbum. The test builds a real AlbumReader (Immich) on the fake sender, so the mocked calls stay as they are.

```text
others = AlbumReader.listAlbums, without this album and the empty ones
search each for photos also in this album, eight at once
return the albums by photo ID
```

```text
lists the ID and name of both when a photo is in two other albums
lists both when two other albums have the same name
leaves out a photo that is in no other album
names every album of the timeline's photos
does not search an empty album
rejects when one search fails, so no album is silently missing
```

## WholePictureReader

### WholePictureReader.readWholePicture

Tests: src/immich/tests/whole-picture-reader.test.ts (new). The whole describe block comes from image-reader.test.ts.

```text
answer = ImageReader.readImage, full size, unedited
null when Immich sent its preview; the picture when it is the original or the photo is unedited
otherwise null when the cropped picture has the same ETag, or either has none
```

```text
returns the original file, edited or not, with one request
returns null when Immich sends its preview
returns Immich's own full-size picture of an unedited photo
for an edited photo
  returns the picture when the cropped one differs
  returns null when both are the same, or either has no ETag
```

## PageFileReader

### PageFileReader.read

Tests: src/server/tests/page-file-reader.test.ts (new). The two cases come from static-files.test.ts, on a real StaticFiles (Server) over a temporary folder holding index.html.

```text
StaticFiles.read('/') when the path starts with /album/, otherwise StaticFiles.read(path)
```

```text
returns index.html as a page for the address of a photo in an album
returns null for a path that only starts with the word
```

## AlbumReadersFactory

### AlbumReadersFactory.build

Tests: src/wiring/tests/album-readers-factory.test.ts (new). This is the one new case. The coverage gate fails without it, since no other test runs the method. It calls one method of each reader on a sender whose ImmichRequestSender.sendJson (Immich) is mocked, and checks the three requests.

```text
build one AlbumReader; give it to OtherAlbumsReader too; return all three
```

```text
builds readers that all read through the sender given
```
