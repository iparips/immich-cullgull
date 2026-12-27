---
created: 2026-12-27
updated: 2026-12-27
---

# Address Tests

## GridFilter

Test file: src/page/address/tests/grid-filter.test.ts (new)

```text
parse reads show and year, getSearch writes them
toggleUnpicked and chooseYear each change one
```

```text
no filter, the unpicked, a year, and both
  parse gives back what getSearch wrote
a year that is not four digits
  counts as none
toggleUnpicked and chooseYear
  leave the other as it was
```

## AlbumAddress

Test file: src/page/address/tests/album-address.test.ts (new)

### parse, getPath and getHistoryState

```text
/album/ID, then nothing, photo/ID, group/ID or compare
compare without a list of photo IDs in the state: the grid
anything else: null
filter = GridFilter.parse
```

```text
the grid, a photo, a group and a comparison, each with and without the filter
  parse gives back what getPath and getHistoryState wrote
a comparison without its photos, or with something else in the state
  is the album's grid
/, an unknown path, or an ID holding other characters
  is null
an unknown parameter
  is left out of getPath
```

### The getters and move methods

```text
each move keeps albumId and filter
each getter is null for the other kinds
```

```text
moving to a photo, a group, a comparison and the grid, with the filter on
  gives the path of each, with the filter
toggleUnpicked and chooseYear
  keep the photo, and change the filter
a photo's address
  has a photo ID, and no group or compared IDs
```

## AddressedView.find

Test file: src/page/address/tests/addressed-view.test.ts (new)

```text
the photo, the group or the compared photos still in the album
none left: the reason
```

```text
the grid
  has no reason, though the album is empty
a photo, a group or a comparison that is there
  has it, and no reason
a comparison with one photo gone
  has the others
each of the three with nothing left
  has its own reason
```

## useAlbumName

Test file: src/page/views/tests/app.test.tsx

```text
the photos in no album: their fixed name
otherwise the name in the list of albums
not in the list: replace with the list of albums, unless closed
```

```text
an album is chosen
  shows its name once the list is read
the photos in no album
  shows their name, though the list is still being read
the album has gone
  shows the list of albums and says why, at the address /
the user went back to the list before the answer came
  shows no reason
the list cannot be read
  heads the album "Album"
```

## AlbumPicker

Test file: src/page/views/tests/album-picker.test.tsx. Its existing tests pass notice as null. The notice itself is asserted through App above.
