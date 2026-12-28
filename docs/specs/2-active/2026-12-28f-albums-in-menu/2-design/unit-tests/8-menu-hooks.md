---
created: 2026-12-28
updated: 2026-12-28
---

# Menu Hook Tests

## AlbumTicks

In src/page/hooks/grid/album-menu/tests/album-ticks.test.ts.

### build

```text
albums = the open one unless it is the timeline, those of otherAlbums for the photos, those of takenOut
heldIds = the photos in it, from the grid's state for the open album
listed when heldIds has any, or takenOut has the album
isTicked = changing ? is adding : heldIds has any
label = name, plus "3 of 5" when it holds some but not all
isWaiting = AlbumChangeBlocker.isBlocked, or unticked with nothing to put back
fullIds = the open album, and those whose held and taken-out photos are all of them
```

```text
two photos in the open album and in others
  lists the open album first, then the others from Z to A
  adds the count to the label of one that holds a single photo
  gives each row the photos it holds
the timeline is open
  leaves it out
the other albums are not read
  lists the open album alone
an album unticked here that holds none of the photos
  keeps its place, unticked, with the photos to put back
  is among fullIds
an album that held one of the two, unticked here
  is not among fullIds
an album unticked here where nothing came out
  is waiting
an album with a removal under way
  is unticked and waiting
an album with an add under way
  is ticked and waiting, with no count while it holds none
photos have left the grid
  still lists their other albums
```

## AlbumMenuList

### build

In src/page/hooks/grid/album-menu/tests/album-menu-list.test.ts. The calls pass a set in place of the open album's ID, and one case is added.

```text
offered = the albums not among fullIds
top = the last album, or else the one updated last, among those offered
```

```text
the last album is among fullIds
  puts the one updated last of those left at the top
```

That is the case for the open album today, with the set in its place. It stays one test.

## Tested Through The Views

- useAlbumMenuList, its AlbumAccess included, and useAlbumTicks through AlbumMenu.
- useModal through AlbumMenu, its focus included.
