---
created: 2026-12-28
updated: 2026-12-28
---

# View Tests

## PhotoCells, AlbumGrid And useAlbumGrid

Test file: grid-drawing.test.tsx. Its three tests of drawing in steps go, with the fake timers. "Leaves the order and the focus alone" stays. The new tests use stubGridLayout(4), 1,000 photos and the file's TestGrid.

```text
opened
  draws the first photos only, and gives the list the height of the rest
  gives every row the height and gap of GridRows
opened at a photo far down
  draws it, with the focus
a new order, with the grid scrolled away
  draws the new first photo, with the focus
an arrow key, with the focused photo scrolled away
  draws the next photo, with the focus
a photo scrolled past
  stops loading its thumbnail
a photo clicked, then a far one with Shift
  shows the first ones as selected on scrolling back
```

Step 1 of the build order brings the second case alone, with no stub.

## AlbumCell

Test file: grid-viewing.test.tsx, since album-grid.test.tsx is near its limit

```text
a file name
  is whole in its title
```

## OtherAlbums And PhotoTile

Test file: src/page/views/tests/other-albums.test.tsx. No PhotoTile test reads the title it loses.

```text
two other albums
  has both names in its title
```
