---
created: 2026-12-28
updated: 2026-12-28
---

# Review

## Design Review

2026-12-28. The reviewer's verdict: not ready. The stage is ready for the build now that every finding is fixed, once the grid console is merged.

### Des-1: No wireframes [fixed]

The change draws a menu over the grid, and the design had no picture of it. The rule asking for one joined the sdd skill while this design was being written.

Fixed: [wireframes](wireframes/1-index.md) show the menu, and its form for a new album.

### Des-2: AlbumMenuList does not type-check [fixed]

AlbumSorter.sort returns AlbumSummary, which loses updatedAt, so tsc refused the albums it sorted.

Fixed: AlbumSorter.sort becomes generic, in 5-menu.md of the interfaces.

### Des-3: Two folders pass 10 files [fixed]

src/immich and src/wire/models each hold 10 files already.

Fixed: src/immich/albums takes AlbumReader and AlbumWriter, and src/wire/models/album-adds the two shapes. Moving AlbumReader is a commit of its own.

### Des-4: Changed methods without a heading in the test plan [fixed]

Seven were named only as covered through another test, and four nowhere, SessionOpener.readOtherAlbumNames among them.

Fixed: each has a heading that says which cases reach it.

### Des-5: A construction site and a fake are unnamed [fixed]

The new route tests build ApiServices too, and aFakeImmich has to mock AlbumReader.listAddable.

Fixed: 3-server.md of the interfaces names both.

### Des-6: buildRoutes may pass 20 lines [fixed]

It has 18 lines, the grid console's favourites will add about two, and this change one.

Fixed: buildMoveServices builds the ArchiveRepository, which frees a line. 4-the-menu.md says that weekly picks needs one more.

### Des-7: Two assumptions could be checked already [fixed]

Both were about how Chrome treats Escape and a right-click while a dialog is open.

Fixed: checked in headless Chrome with a bare page, and both hold. They are out of the assumptions.

### Des-8: The README text for the first menu commit is missing [fixed]

The README changes in two commits, and only the final text was given.

Fixed: 6-readme-text.md lists what the first one words differently.

### Des-9: A comment goes stale [fixed]

SessionContents.isMoving says that every change is ignored while photos move, and an add is not.

Fixed: 4-session.md of the interfaces has the new comment.

### Des-10: One message is only in the test plan [fixed]

The words for a new album that could not be made were not in the design.

Fixed: 3-adding-photos.md has them.

### Des-11: Methods named without their class [fixed]

Five places in the test plan did this, and PageServer.logAdd had no stub.

Fixed: each names its class, and the stub is in 3-server.md of the interfaces.
