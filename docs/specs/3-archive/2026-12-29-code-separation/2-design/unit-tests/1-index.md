---
created: 2026-12-29
updated: 2026-12-29
---

# Unit Tests

All 1906 test cases survive with their names, and one joins them, so the suite ends at 1907 in 208 files. A case that moves keeps its body, bar the class it constructs. Paths are today's, since the splits come before the move.

- [2-new-classes.md](2-new-classes.md) - the cases that move to a new class, and the one new case
- [3-changed-methods.md](3-changed-methods.md) - the existing methods that change

AlbumReader.listAlbums and AlbumReader.readPhotos keep their four cases in album-reader.test.ts. ImageReader.readImage keeps its two in image-reader.test.ts.

## Fakes

### src/server/tests/fakes.ts

- buildServices also returns addableAlbumReader and otherAlbumsReader.
- mockAlbums takes the services, and mocks AddableAlbumReader.listAddable and OtherAlbumsReader.readOtherAlbums on their new classes.
- aFakeCropService passes addableAlbumReader.

### src/server/crops/replacing/tests/fakes.ts

- aFakeReplacingImmich gains a WholePictureReader (Immich, new) built on immich.imageReader, with WholePictureReader.readWholePicture mocked.
- It mocks AddableAlbumReader.listAddableOf on immich.addableAlbumReader.
- buildReplacerParts passes both readers.

### src/immich/tests/fakes.ts

It stays as it is until the move takes it to src/shared/testUtils/fake-immich.ts. There it imports AssetSearcher and ImmichRequestSender (Immich) from the shared index.
