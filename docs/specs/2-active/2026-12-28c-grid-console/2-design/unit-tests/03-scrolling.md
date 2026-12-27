---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For Scrolling

All in src/page/hooks/grid/drawing/tests.

## GridScreen

Test file: grid-screen.test.ts. The cases on a toolbar are rewritten without one.

### measure, findFirstShown and isWhollyShown

```text
rows from the columns fitted, the count and the months
nothing covers the top of the window
```

```text
an element stands before the list
  still counts a photo at the window's very top as wholly shown
the last pixel of a row is in the window
  finds that row first, and the next one once it has gone
```

### isPartlyShownAfter

```text
top of the cell above the window's end, and its bottom below the window's start, once scrolled
```

```text
one pixel of the cell at either end of the window
  is true
the cell just past either end
  is false
a distance that brings the cell in
  is true
```

### getScrollTo

```text
scrolls up to 8px above the cell, or above its heading when given its height
```

```text
the existing cases, with 8px from the window's top
a heading's height, for a cell above the window
  scrolls up to 8px above the heading
```

## GridScroller

### settle

Test file: grid-scroller.test.ts. The existing cases stay, with a listing for the IDs. "does not scroll when the toolbar grows" is renamed for a grid that moves down.

```text
place to return to, first settle only:
  distance = the held photo's offset less its old one
  no compared photo partly shown after that: add GridScreen.getScrollTo of the first
new focus: GridScreen.getScrollTo, with the heading's height
same focus: as today
```

```text
with a place to return to, and the page at the very top
  puts the held photo back at its height
  puts it back at its height when photos above it have gone
  holds the photo that follows when the held one has gone
  leaves the page there when only part of a compared photo shows
  scrolls on to the first compared photo when none would show
  scrolls to a new focus after that, as without a place
  does nothing in an empty grid
a new focus in the first row of a month above the window
  brings the heading into view
a new focus in a later row
  leaves 8px above the cell
```

### follow

The existing cases stay, with a listing for the IDs.

```text
hold the focused photo when wholly shown, else the first in sight. Never scroll
```

## useDrawnPhotos

Test file: use-drawn-photos.test.ts

```text
GridScroller is made with returnPlace, once
```

```text
a place to return to far down
  draws the rows there on the first render
another place on a later render
  does not scroll
months turned on
  draws again for the new rows
```
