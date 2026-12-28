---
created: 2026-12-28
updated: 2026-12-28
---

# Unit Tests: Culling

## PhotoFilter

### passes

Test file: src/culling/tests/photo-filter.test.ts (new)

```text
passes = the mark passes, and the year is null or the photo's, and the orientation is null or the photo's
```

```text
each mark, over one plain, one picked, one culled, one starred and picked, and one starred but unpicked photo
  all passes every photo
  unpicked passes those without a pick, the culled included
  culled passes the culled
  picked passes the picked
  starred passes both starred photos
  starred or picked passes the picked and both starred
a year
  passes only photos of that year
an orientation, over a wide, a tall and a square photo
  landscape passes the wide one
  portrait passes the tall one
  none passes all three
```

### setMark, setYear, setOrientation, passesAll

Test file: the same

```text
setMark, setYear and setOrientation
  each changes its own part alone
passesAll
  is true with nothing chosen
  is false with only a mark, only a year or only an orientation
```

## CullAlbum

Test file: src/culling/tests/cull-album.test.ts

### getListedPhotos

```text
photos = the album's own array when filter.passesAll
         else those that pass, and the one shown
```

```text
a filter
  lists the photos that pass, in the album's order
the photo shown fails the filter
  lists it in its place among the others
nothing is chosen
  gives the same array after a mark
```

The cases for each mark move to PhotoFilter.passes. The test of two years keeps its check of CullAlbum.getPhotosToGroup.

### countHiddenUnpicked

```text
count the photos of filter.year that are not picked and do not pass
```

```text
a landscape and a portrait unpicked, and a portrait picked
  counts the unpicked portrait alone under Landscape
a year chosen
  leaves out the unpicked of other years
```
