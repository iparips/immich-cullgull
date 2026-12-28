---
created: 2026-12-28
updated: 2026-12-28
---

# View Tests

## CardAlbums

In src/page/views/grid/tests/card-albums.test.tsx, with stubCardRoom. Each case that needs a new size fires stubResizeObserver.

```text
always: the box that useCardRoom measures, holding
null: "Checking other albums"; none: nothing; one: "Also in " + its name
several: a line for each of CardLines.build, given the names from Z to A
```

```text
the albums are being read
  says that it is checking
no other album
  shows nothing
one album
  names it in a sentence
several albums, given out of order
  draws a line for each, from Z to A, and has every name in the title
the albums arrive after the card was drawn, as they do when an album opens
  draws the lines that fit
the card loses room after it was drawn
  draws the lines again to fit
```

OtherAlbums keeps its tests in other-albums.test.tsx, with albums in place of names.

## AlbumCell

In src/page/views/grid/tests/album-grid.test.tsx, the existing case at lines 285-294 passes [{ id, name }] and still expects "Also in Photo Frame".

## AlbumMenu

In a new file, src/page/views/grid/album-menu/tests/ticked-albums.test.tsx. It renders AlbumMenu with a session whose CullSession.removeFromAlbum the test answers, and draws it again with the changed session.

```text
a press on a row that is waiting or locked, or while getAccessFn says reading: nothing
ticked: CullSession.removeFromAlbum with its held photos, then keep what came out
unticked: CullSession.putBackInAlbum with the photos taken out
```

```text
a photo in the open album and in Beach
  shows both ticked, above the albums to add to
  unticking Beach
    takes out the photos in it, and does not close the menu
    keeps the row, and the focus on it, once the photos have left
    ticking it again puts back the photos that came out
    does not offer Beach among the albums to add to
  unticking the open album
    keeps the menu open once the photos have left the grid
two of three photos in Beach
  sends only those two when it is unticked
  still offers Beach to add to
Immich refused some of the first removal, and a second took out the rest
  ticking it again puts back the photos of both
an album with a change under way
  ignores a press on its row, and on its button among those to add to
an album the user may only view
  is disabled, and its title says why
the albums to add to are being read
  ignores a press on a row
the albums to add to could not be read
  still takes photos out
the other albums are being read, could not be read, or are none
  shows the line for each
the session has a message
  is not shown before this menu changes something, and is after
text typed in the search bar
  leaves the ticked albums alone
```

In album-menu.test.tsx the heading becomes "Albums of 2 photos", as it does in photo-menu.test.tsx. One case is added there.

```text
the menu opens
  puts the focus in the search bar
```

## AlbumView

In a new file, src/page/views/grid/album-menu/tests/taking-photos-out.test.tsx, with a whole AlbumView and a fake PageApi.

```text
the only photo of the open album is unticked from it
  leaves the grid, while the menu stays open and names the album unticked
  after the menu closes, Z puts it back in the grid
```

## UndoButton

In src/page/views/sections/tests/undo-button.test.tsx.

```text
the latest step is a removal of one photo
  reads "Undo removal of 1 (Z)"
UndoBlocker blocks the step
  is disabled
```

The existing table of what blocks it stays here for moves and culls. The cases for removals are in [6-undo.md](6-undo.md).
