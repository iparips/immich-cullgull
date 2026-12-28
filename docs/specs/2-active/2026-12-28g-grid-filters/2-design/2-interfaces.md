---
created: 2026-12-28
updated: 2026-12-28
---

# Interfaces: Grid Filters

In build order. A type is marked new where the change adds it. The filter types and CullAlbum are in the culling package, and every other type is in the page.

## The Filter

```typescript
// src/culling/photo-filter.ts, new
export type MarkFilter = 'all' | 'unpicked' | 'culled' | 'picked' | 'starred' | 'starred-or-picked' // moves here, gains two
export type Orientation = 'landscape' | 'portrait'

/** Which photos show. A photo must pass every part. */
export class PhotoFilter {
  constructor(
    readonly mark: MarkFilter = 'all',
    readonly year: number | null = null, // null for every year
    readonly orientation: Orientation | null = null, // null for both, and for square photos
  ) {}
  setMark(mark: MarkFilter): PhotoFilter {}
  setYear(year: number | null): PhotoFilter {}
  setOrientation(orientation: Orientation | null): PhotoFilter {}
  passesAll(): boolean {} // true when no part is chosen
  passes(photo: Photo, marks: PhotoMarks): boolean {}
}
```

src/culling/index.ts exports PhotoFilter, MarkFilter and Orientation from this file, and no longer takes MarkFilter from cull-album.ts.

```typescript
// src/culling/cull-album.ts
class CullAlbum {
  getListedPhotos(filter: PhotoFilter, shownId: string | null): readonly Photo[] {} // the year moves into filter
  /** Those "Delete the unpicked" would take from the filter's year, though the filter hides them. */
  countHiddenUnpicked(filter: PhotoFilter): number {} // new
}
```

CullAlbum.getListedPhotos returns the album's own array when PhotoFilter.passesAll is true, as it does today for "all", so that a mark does not list the grid again.

## The Arrangement

```typescript
// src/page/hooks/grid/grid-arrangement.ts
class GridArrangement {
  constructor(readonly filter: PhotoFilter = new PhotoFilter(), readonly isByMonth = false) {} // year moves into filter
  static start(albumId: string): GridArrangement {}
  setFilter(filter: PhotoFilter): GridArrangement {} // took a MarkFilter
  toggleByMonth(): GridArrangement {}
}
```

GridArrangement.setYear and GridArrangement.toggleUnpicked go. Each construction site changes the same way, from `new GridArrangement(mark, year, isByMonth)` to `new GridArrangement(new PhotoFilter(mark, year), isByMonth)`:

- GridArrangement.start, GridArrangement.setFilter and GridArrangement.toggleByMonth, in the class itself
- src/testUtils/album-grid-props.ts:10
- the tests grid-arrangement, grid-console, view-section, grid-months and grid-viewing

What reads the arrangement:

- useAlbumGrid's useListing passes arrangement.filter to CullAlbum.getListedPhotos. Its buildArranging takes the year from arrangement.filter.year, and drops onToggleUnpicked.
- AlbumGrid's key for PhotoCells takes the year from arrangement.filter.year, so a new year still scrolls to the focused photo. The other two filters leave it alone, as the marks filter does today.
- AlbumView passes arrangement.filter and the viewed photo's ID.
- GridConsole's buildMoveActions takes the year from arrangement.filter.year. It adds " (20 hidden)" to the end of labelEnd when CullAlbum.countHiddenUnpicked is above zero.
- The Arranging interface in grid-actions.ts loses onToggleUnpicked, and GridActions.buildShortcuts loses R.

## The Controls

```tsx
// src/page/views/grid/console/choice-select.tsx, new
export interface Choice<T extends string> {
  value: T
  label: string
}
interface ChoiceSelectProps<T extends string> {
  label: string // its aria-label
  value: T
  choices: readonly Choice<T>[]
  onChoose: (value: T) => void
}
/** A dropdown that gives up the focus once the mouse has chosen, so that the grid's keys work. */
export function ChoiceSelect<T extends string>(props: ChoiceSelectProps<T>) {}

// src/page/views/grid/console/filter-controls.tsx, new
interface FilterControlsProps {
  album: CullAlbum
  filter: PhotoFilter
  onFilter: (filter: PhotoFilter) => void
}
/** The year, the marks and the orientation. */
export function FilterControls(props: FilterControlsProps) {}
```

- ChoiceSelect remembers whether a pointer press or a key came last. On a choice it calls onChoose, then blurs only after a pointer press.
- FilterControls holds three ChoiceSelects, labelled "Year", "Photos to show" and "Orientation". It keeps today's year options, "2015 (0)" for a year with no photos left included.
- The empty string stands for all years and all orientations, and becomes null in the filter.

ViewSection keeps its props. It wraps its controls in three `div` elements with the class view-block, the role group and the labels "Filter", "Sort" and "Group":

| Block  | Holds                                                    |
|--------|----------------------------------------------------------|
| Filter | FilterControls                                           |
| Sort   | A ChoiceSelect labelled "Sort photos"                    |
| Group  | "Group by month", "Auto group (A)" and the tolerance     |

The files list-controls.tsx and mark-filter-buttons.tsx go, with list-controls.test.tsx.
