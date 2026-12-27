---
created: 2026-12-28
updated: 2026-12-28
---

# Scrolling Tests

## GridScroller

### settle

Test file: grid-scroller.test.ts (new), with stubGridLayout(4) and 100 photos

```text
new focus: scroll by GridScreen.getScrollTo of the focused photo
same focus, held photo's offset and window's height as before: no scroll
same focus otherwise: scroll by the change in offset, unless window.scrollY is 0,
                      and for a focused held photo also by GridScreen.getScrollTo
under 1px: no scroll
then GridScroller.follow
```

```text
a new focus
  scrolls to a photo far down, and returns rows that hold it
  does not scroll when nothing has the focus
the same focus
  leaves the page alone when nothing changed, though the user scrolled the focus away
  leaves the page alone when nothing changed, though the focus is close to the edge
  the focused photo was on screen
    keeps it at its height when the columns change
    scrolls it into view when the window gets shorter
  the focused photo was off screen
    keeps the top row at its height when photos above it go
    stays put when the photo it held has gone
  at the very top
    does not scroll when the toolbar grows
    scrolls to a focused photo that fewer columns push off screen
```

For the toolbar case, the test replaces the list's own getBoundingClientRect to put the grid 41px further down.

### follow

Test file: grid-scroller.test.ts

```text
scrolled by the user
  returns the rows now near the screen, without scrolling
no photos
  returns none
```

## useDrawnPhotos

Test file: use-drawn-photos.test.ts (new), with stubGridLayout(4) and a list element in the document

```text
other rows than those drawn: GridScreen.findDrawn, and GridScroller.settle once they are drawn
otherwise: GridScroller.settle on a render or resize, GridScroller.follow on a scroll
```

```text
first render
  draws the rows near the top
  draws the whole height before it scrolls to a focus far down
a scroll
  draws the rows now near the screen, before the event returns
  returns the same object while the rows are the same
a resize
  draws for the new number of columns
unmounted
  no longer listens to the window
```

The scroll case fires its event outside act, which alone would hide a missing flushSync. The second case records the list's height at the call to window.scrollBy. A spy on it does so, reading the hook's last result.
