---
created: 2026-12-28
updated: 2026-12-28
---

# Menu Part Tests

## AlbumMenuTarget

### build

In a new file, src/page/hooks/grid/album-menu/tests/album-menu-target.test.ts.

```text
photoIds = selectedIds if it has the photo, else the photo alone
```

```text
the photo is one of several selected
  takes every selected photo
the photo is not selected while others are
  takes that photo alone
nothing is selected
  takes that photo alone
```

## AlbumMenuList

In a new file, src/page/hooks/grid/album-menu/tests/album-menu-list.test.ts.

### build

```text
albums = all but the open one
top = the one with lastAlbumId, else the one with the latest updatedAt, else null
others = the rest, through AlbumSorter.sort with 'name-z-a'
```

```text
the last album is in the list
  is at the top, though another was updated later
the last album is the one open, is not in the list, or is null
  puts the album updated last at the top
the open album was updated last
  is left out, and the next latest is at the top
the others
  run Z to A, with numbers compared as numbers, and without the top one
no albums
  has no top and no others
```

### filterByName

```text
keep the names that contain the trimmed text, in capitals or not
```

```text
text in other capitals, with spaces around it
  keeps the albums that match, in the same order
the top album does not match
  has no top, and moves no other there
blank text
  keeps every album
```

### isEmpty

```text
true with no top and no others
```

```text
only a top album
  is false
nothing matches
  is true
```

## AlbumSorter

### sort

Only its type changes. album-sorter.test.ts covers it as before.
