---
created: 2027-01-01
updated: 2027-01-01
---

# Unit Tests: Culling

Every name is Culling's. Test files are in src/culling/page/views. All of it keeps its behaviour, so every case exists today and stays as it is.

## useAlbumGrid

Test files: grid/tests/album-grid.test.tsx, grid-viewing.test.tsx, grid-drawing.test.tsx and grid-shift-arrows.test.tsx.

```text
grid = usePhotoGrid(listing, initialId, startId, startSelectedIds, returnPlace, session.replacedPhotos)
shortcuts = grid.arrowShortcuts, then GridActions.buildShortcuts(focusedId)
```

```text
? pressed
  lists the shortcuts
"Auto group" selects another group
  moves the focus to its first photo
```

## PhotoCells And AlbumCell

Test files: grid/tests/album-grid.test.tsx and grid-favourites.test.tsx.

```text
PhotoCells: PhotoGrid with labelsHeight 144, and an AlbumCell for each photo with its group and marks
AlbumCell: PhotoCell with culled, grouped, the group's colour and in-group, as each applies
```

```text
photos in the current group, and one in none
  colours photos by group, and leaves the others plain
```

## AlbumMenu

Test files: album-menu.test.tsx, ticked-albums.test.tsx and taking-photos-out.test.tsx, all in grid/album-menu/tests.

```text
PhotoMenu around the form for a new album, or else the ticked albums and those to add to
```

```text
an album clicked
  adds the photos to it, and closes
an album unticked
  takes the photos out, and stays open
```

## AlbumScreen

Changes its imports, and the hook's name. Test file: tests/menu-of-an-opened-photo.test.tsx.

```text
side by side
  adds only the photo right-clicked
the photo taken out of the album
  stays open on it, though the next one shows
```
