---
created: 2026-12-28
updated: 2026-12-28
---

# Build Test Coverage: Grid Filters

Coverage is strong: every new branch has a test that fails when it breaks. This describes the tree after the review's fixes.

[y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    AlbumView["AlbumView [Page]<br/>Responsibility: hold the arrangement, and list photos for the open one"]
    Grid["AlbumGrid, useAlbumGrid, GridActions [Page]<br/>Responsibility: list the photos, and act on keys"]
    Console["GridConsole.buildMoveActions [Page]<br/>Responsibility: label the delete with its hidden count"]
    View["ViewSection [Page]<br/>Responsibility: lay out filter, sort and group"]
    Controls["FilterControls [Page, new]<br/>Responsibility: offer year, marks and orientation"]
    Choice["ChoiceSelect [Page, new]<br/>Responsibility: give up the focus after a mouse choice"]
    Arrangement["GridArrangement [Page]<br/>Responsibility: hold the filter and the grouping"]
    Album["CullAlbum [Culling]<br/>Responsibility: list photos, and count the hidden unpicked"]
    Filter["PhotoFilter [Culling, new]<br/>Responsibility: say which photos show"]

    AlbumView --> Grid
    AlbumView --> Album
    AlbumView --> Arrangement
    Grid --> Console
    Grid --> Album
    Console --> View
    Console --> Album
    View --> Controls
    View --> Choice
    View --> Arrangement
    Controls --> Choice
    Controls --> Filter
    Arrangement --> Filter
    Album --> Filter
```

Arrows: uses-relationship (client to supplier).

## PhotoFilter

### passes

```text
[y] each of the six marks
[y] the year is null, or the photo's
[y] landscape is wider, portrait is taller, and a square is neither
```

- photo-filter.test.ts: one case for each mark and orientation, and one for the year

Gaps: none.

### setMark, setYear, setOrientation, passesAll

```text
[y] each setter changes its own part alone
[y] passesAll is false with only a mark, a year or an orientation
```

- photo-filter.test.ts

Gaps: none.

## CullAlbum

### getListedPhotos, countHiddenUnpicked

```text
[y] passesAll -> the album's own array
[y] else those that pass, and the one shown
[y] hidden: of the year, not picked, and not passing
```

- cull-album.test.ts

Gaps: none.

## GridArrangement, useAlbumGrid And AlbumGrid

```text
[y] setFilter and toggleByMonth change one part alone
[y] "Auto group" keeps to the filter's year
[y] a new year draws the focused photo
```

- grid-arrangement.test.ts, view-section.test.tsx and grid-drawing.test.tsx

Gaps: no test presses R, which has no code left to run.

## ChoiceSelect, FilterControls And ViewSection

```text
[y] a pointer press came last -> blur, else keep the focus
[y] each dropdown shows its choice, and passes on a new one
[y] an empty string becomes null
[y] the chosen year stays with a count of 0
[y] the blocks come as Filter, Sort, Group
[n] the gaps between the blocks
```

- choice-select.test.tsx, filter-controls.test.tsx and view-section.test.tsx

Gaps: the gaps are style, which only a browser shows. The events a real dropdown sends are assumed, so the acceptance criteria check them.

## GridConsole And AlbumView

```text
[y] none hidden -> the label as before, else the count after the year
[y] the delete still takes the hidden photos
[y] the open photo stays listed when it no longer passes
```

- grid-console.test.tsx and album-view.test.tsx

Gaps: none.
