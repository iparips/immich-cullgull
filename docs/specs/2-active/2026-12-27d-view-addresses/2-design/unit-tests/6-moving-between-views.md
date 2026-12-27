---
created: 2026-12-27
updated: 2026-12-27
---

# Tests For Moving Between Views

## useScreen and AlbumScreen

Test file: src/page/views/tests/address-moves.test.tsx (new), rendering App. The existing file album-view.test.tsx is near half of ESLint's limit of 240 lines, so these get their own.

```text
show what AddressedView.find gives for the address
each button and key pushes; taking a photo out replaces
```

```text
opening a photo, then the next, then going back twice
  shows the first photo, then the grid
  has read the album once
"Back to the grid" from a photo, then going back
  shows the photo again
"Show unpicked", then going back
  shows every photo again
choosing a year, then going back
  shows every year again
an address with a year
  shows that year alone, and keeps it on opening a photo
an address with the filter on
  shows the unpicked alone, and keeps the filter on opening a photo
a reload of a photo's address
  shows that photo
a comparison, reloaded
  shows the same photos
a comparison with one photo taken out, reloaded
  shows the photos left, and going back shows the grid
a comparison's address with no photos kept
  shows the grid, at the grid's address
moving away and back after a delete
  still offers "Undo delete"
going to a comparison directly from another
  downloads the photos of the second
```

## useViewedId

Test file: src/page/views/tests/album-view.test.tsx, whose test "returns to the grid at the photo last seen alone" stays

```text
the photo, the first compared photo, or null after a group
the grid leaves it as it was
```

```text
going back from the second photo to the first, then to the grid
  has the focus on the first photo
going back from a group
  has the focus on the group's first photo
```

## usePageAddress

Test file: src/page/hooks/address/tests/use-page-address.test.ts (new)

```text
push: a new step, no notice, step + 1
replace: the same step in the browser, with or without a notice
popstate: read the address again, no notice, step + 1
path differs from the address after a push: push again each second
an address getPath would write differently: replace it
```

```text
push
  adds one step to the browser's history, and clears the notice
replace
  adds none, and sets the notice
going back
  has the earlier address, and no notice
the browser drops the step
  has the new address at once, and the browser has it a second later
an unknown path
  becomes / without adding a step
the hook has mounted
  leaves scrolling to the page
the hook has unmounted
  no longer follows popstate
```
