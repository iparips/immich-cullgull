---
created: 2026-12-27
updated: 2026-12-28
---

# Address Tests

## AlbumAddress

### build, parse, getPath and getHistoryState

Test file: src/page/address/tests/album-address.test.ts (new)

```text
build: the album's grid, arranged as GridArrangement.start gives
parse: /album/ID, then nothing, photo/ID, compare/ID, compare or weekly-picks
compare without a list of photo IDs in the state: the grid
anything else: null
arrangement = GridSearch.parse
```

```text
an album just chosen
  has the grid's address, with no parameters
the grid, a photo, a group, a comparison and the weekly picks, each with and without a filter
  parse gives back what getPath and getHistoryState wrote
a comparison without its photos, or with something else in the state
  is the album's grid
/, an unknown path, or an ID holding other characters
  is null
an unknown parameter
  is left out of getPath
```

### The move methods and arrange

Test file: src/page/address/tests/album-address.test.ts (new)

```text
each move keeps albumId and arrangement
arrange keeps the view
```

```text
moving to each view, with a filter on
  gives the path of each, with the filter
arranging a photo's address
  keeps the photo, and changes the filter
```

## ViewFinder

### find

Test file: src/page/address/tests/view-finder.test.ts (new)

```text
the photo, the group, the compared photos still in the album, or the screenshots
none left: missing, with the reason
```

```text
the grid, though the album is empty
  is the grid
a photo, a group, a comparison or weekly picks that are there
  has them
a comparison with one photo gone
  has the others
weekly picks whose screenshots have left the album
  still has them
each of the four with nothing left
  has its own reason
```

## useAlbumName

Test file: src/page/views/tests/app.test.tsx

```text
the known name, or the timeline's: no list is read
otherwise the name in the list of albums
not in the list: replace with the list of albums, unless closed
```

```text
an album is chosen in the list
  shows its name at once, and does not read the list again
an album's address is opened
  shows its name once the list is read
the timeline's address is opened
  shows its name at once
the album has gone
  shows the list of albums and says why, at the address /
the user went back to the list before the answer came
  shows no reason
the list cannot be read
  heads the album "Album"
```

## App and AlbumView

Test file: src/page/views/tests/app.test.tsx. Its two existing tests stay. Choosing an album also expects its address. The rest of App and AlbumView is reached through renderAlbum, in address-moves.test.tsx and group-moves.test.tsx.

```text
an album is chosen in the list, then the user goes back
  shows the list again
```

## AlbumPicker

Test file: src/page/views/tests/album-picker.test.tsx. Its existing tests pass notice as null. The notice itself is asserted through App above.
