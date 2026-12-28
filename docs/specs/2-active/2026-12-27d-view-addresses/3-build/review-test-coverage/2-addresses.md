---
created: 2026-12-28
updated: 2026-12-28
---

# Coverage: Addresses

## AlbumAddress

### build, parse, getPath and getHistoryState

```text
[y] the path is not one of an album's views: null
[y] photo/ID, compare/ID
[y] weekly-picks/ID, or photo with no ID: null
[y] compare, with a list of photo IDs in the browser's step
[y] compare, with no list, an empty one, or one holding no text: the grid
[y] weekly-picks, and the grid
```

- album-address.test.ts: each view written and read back, with and without filters
- album-address.test.ts: five states without photos, and nine paths that lead to the list of albums

Gaps: none.

### The move methods and arrange

```text
[y] each move keeps the album and the filters
[y] arrange keeps the view
```

- album-address.test.ts

Gaps: none.

## GridSearch

### parse and format

```text
[y] show, year and orientation, each only when set
[y] a year of fewer than four digits is padded
[y] month only when it differs from how the album starts
[y] month neither on nor off: as the album starts
```

- grid-search.test.ts

Gaps: none.

## PhotoFilter

### parse

```text
[y] each part known: kept
[y] each part unknown: not set, leaving the others
```

- photo-filter.test.ts

Gaps: none.

## ViewFinder

### find

```text
[y] the grid, a photo, a group, a comparison, the weekly picks
[y] a comparison with one photo gone: the others
[y] each of the four with nothing left: its own reason
```

- view-finder.test.ts

Gaps: none.

## AlbumNavigator

### Every method

```text
[i] showGrid, showGroup, showPhotos, showWeeklyPicks, arrange: push
[y] changeCompared, photos left: replace
[y] changeCompared, none left: push the grid, so going back shows the last photo
[y] closeView: nothing once another view shows
```

- address-moves.test.tsx, group-moves.test.tsx, album-weekly-picks.test.tsx and closing-a-group.test.tsx, through the page

Gaps: none. It has no test file of its own, as the test plan says.

## StaticFiles

### read

```text
[y] / or a path under /album/: index.html, as a page
[y] /albums: null
[y] any other path: as before
```

- static-files.test.ts

Gaps: none.
