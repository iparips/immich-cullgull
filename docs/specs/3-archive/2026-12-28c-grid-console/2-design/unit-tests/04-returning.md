---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For The Place To Return To And The Focus

## GridPlace

Test file: src/page/hooks/grid/drawing/tests/grid-place.test.ts (new)

### measure

```text
held = GridScreen.findFirstShown, with its offset
```

```text
a page scrolled part way into a row
  holds that row's first photo at its height, though another has the focus
```

### findHeld, setCompared, findCompared and findFocus

```text
nearest(id): itself if listed, else the next one listed, else the last before
```

```text
findHeld
  is the held photo while it is listed
  is the next photo still listed when it has gone
  is the last photo left when none follows
  is null when none is listed
findCompared
  is each compared photo, or the one that takes its place
  leaves out a photo that was not listed when the grid was left
setCompared
  replaces the photos compared, and keeps the held row and the focus
findFocus
  is the first of the compared photos' places
  is the photo that had the focus when none was compared
```

## usePhotoList

Test file: src/page/hooks/tests/use-photo-list.test.ts (new)

```text
first focus = initialId, else the first photo
startId: takes the focus when it changes after the start
up and down: findInNextRowFn, else the count of the first row's cells
```

```text
an initialId and a startId
  starts at the initialId
startId changes later
  moves the focus to it
startId changes to null
  leaves the focus alone
findInNextRowFn is given
  moves the focus to the photo it finds on the up and down arrows
no photos are listed
  does not call it
```

The count of cells is covered by a new case in compare-view.test.tsx, "moves a whole row with the up and down arrows". "moves a whole row" in album-grid.test.tsx now takes its columns from stubGridLayout.
