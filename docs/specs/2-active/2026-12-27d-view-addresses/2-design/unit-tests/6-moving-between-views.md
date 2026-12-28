---
created: 2026-12-27
updated: 2026-12-28
---

# Tests For Moving Between Views

## useScreen, AlbumNavigator and AlbumScreen

Test file: src/page/views/tests/address-moves.test.tsx (new), through renderAlbum. album-view.test.tsx is near ESLint's limit of 240 lines, so these get their own.

```text
show what ViewFinder.find gives for the address
each button and key pushes; taking a photo out replaces
```

```text
opening a photo, then the next, then going back twice
  shows the first photo, then the grid
  has read the album once
"Back to the grid" from a photo, then going back
  shows the photo again
choosing a mark, a year, an orientation or "Group by month", then going back
  shows the grid as it was before
an address with filters
  shows those photos alone, and keeps the filters on opening a photo
a reload of a photo's address
  shows that photo
a comparison, reloaded
  shows the same photos
a comparison with one photo taken out, reloaded
  shows the photos left, and going back shows the grid
a comparison whose last photo is taken out
  shows the grid, with no reason
a comparison's address with no photos kept
  shows the grid, at the grid's address
moving away and back after a delete
  can still undo it
going to a comparison directly from another
  downloads the photos of the second
```

src/page/hooks/tests/use-screen.test.ts keeps its cases of startSelectedIds. It renders a hook that calls usePageAddress and useScreen together, at an album's address. Its other cases go: the files below cover them.

## useSentScreenshots

Test file: src/page/views/tests/album-weekly-picks.test.tsx

```text
hold the photos sent while the address is the weekly picks'
```

```text
the screenshots have left the album since
  still shows them
a reload
  shows the grid and says that the list was not kept
  asks for no second reading
going back to the grid, then forward
  shows the grid and says that the list was not kept
"Copy and delete" that ends after going back to the grid and opening a photo
  stays on the photo
```

## useLastView

Test file: src/page/hooks/address/tests/use-last-view.test.ts (new)

```text
the table under Where The Grid Starts Again
the grid and a missing view leave it as it was
```

```text
a photo, a group, a comparison and the weekly picks, each followed by the grid
  has the viewed photo, the compared photos, and whether the selection comes back
a group with a photo taken out since it opened
  has the photos it opened with
nothing has shown yet
  has none
```

The existing tests of where the grid starts, in closing-a-group.test.tsx and album-view.test.tsx, stay. One case joins them in address-moves.test.tsx:

```text
going back from the second photo to the first, then to the grid
  has the focus on the first photo
```

## usePageAddress

Test file: src/page/hooks/address/tests/use-page-address.test.ts (new)

```text
push: a new step, no notice, step + 1
pushFrom: push while that step shows, otherwise nothing
replace: the same step in the browser, with or without a notice
popstate: read the address again, no notice, step + 1
path differs from the address after a push: push again each second
an address AlbumAddress.getPath would write differently: replace it
```

```text
push
  adds one step to the browser's history, and clears the notice
pushFrom an earlier step
  changes nothing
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
