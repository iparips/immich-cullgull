---
created: 2026-12-28
updated: 2026-12-28
---

# Grid Tests

## findPhotoId

In a new file, src/page/views/grid/tests/photo-menu.test.tsx, through AlbumGrid. The clicks in album-grid.test.tsx cover its use by readClick.

```text
the closest element with data-photo-id, or null
```

## useAlbumMenu

### handleContextMenu

In the same file, photo-menu.test.tsx.

```text
photoId = findPhotoId(event.target); return when null
preventDefault, then set the target
```

```text
a right-click on a photo's image, name or button
  opens the menu, and holds back the browser's
a right-click on the list between photos
  opens nothing, and leaves the browser's menu alone
a right-click on one of two selected photos
  says "Add 2 photos"
a right-click on a photo outside the selection
  says "Add 1 photo", and leaves the selection and the focused photo as they were
an album chosen
  passes the photos on, and keeps the selection
the menu closed
  leaves the selection and the focused photo as they were
```

## PhotoCells

Passes onContextMenu to its list with the other list props. The cases above reach it.

## AlbumView

### AlbumScreen

In src/page/views/tests/album-view.test.tsx.

```text
passes its api and album ID to AlbumGrid
```

```text
a right-click in the grid of "album-1", which is among the albums read
  lists the others without it
a right-click on a photo opened alone, or side by side
  opens no menu, and leaves the browser's alone
```
