---
created: 2026-12-28
updated: 2026-12-28
---

# Coverage: Following The Address

## usePageAddress

### push, pushFrom, replace, and going back

```text
[y] push: one step more, and no notice
[y] pushFrom: nothing from an earlier step
[y] replace: the same step, with the notice
[y] popstate: the earlier address, and no notice
[y] popstate after unmounting: ignored
[y] a path written another way: replaced
[y] a step the browser drops: shown at once, pushed again until taken
```

- use-page-address.test.ts

Gaps: none.

## useMissingView

### useMissingView

```text
[y] the photo on screen went: push the next one listed
[y]   the next went too: the one after it
[y]   none after it: the one before
[y]   the filter hides the open photo by now: still the one after it
[y]   none left: the grid
[y] the group or comparison on screen went: push the grid
[y] anything else went: replace with the grid and the reason
```

- archiving-a-photo.test.tsx: the photo cases. This review added three: the next went too, none after it, and the filter
- group-moves.test.tsx and address-moves.test.tsx: the rest

Gaps: none.

## useLastView and useScreen

### Where the grid starts

```text
[y] a photo, a group, a comparison and the weekly picks, each then the grid
[y] a group with a photo taken out since: as it opened
[y] nothing shown yet
[y] the photo last viewed has gone: where the grid was left
```

- use-last-view.test.ts, use-screen.test.ts and closing-a-group.test.tsx
- address-moves.test.tsx: the last case, added by this review

Gaps: none.

## useShownGroup and useSentScreenshots

### Both hooks

```text
[y] a group shown is selected
[y] shown while photos move: selected once they have moved
[y] screenshots are held after they leave the album
[y] and dropped once another view shows
```

- group-moves.test.tsx and album-weekly-picks.test.tsx

Gaps: none.

## App, AlbumView and useAlbumName

### Opening an address

```text
[y] an album chosen in the list: its name at once, with no second read
[y] a bookmark: "Album", then the name from the list
[y] the timeline: its name, with no list read
[y] the album is not in the list: the list of albums, and why
[y] the answer comes after leaving: ignored
[y] the list cannot be read: stays, headed "Album"
[y] the album cannot be read: its message alone, at the same address
[i] another album's address: a new session
```

- app.test.tsx, and group-moves.test.tsx for the album that cannot be read

Gaps: the last branch, under Gaps in [1-index.md](1-index.md#gaps).
