---
created: 2027-01-01
updated: 2027-01-01
---

# Interfaces

Only what is new or changed. Every other class and hook moves with its signature as it is, to the path [5-tasks.md](5-tasks.md) gives. [4-interfaces-grid-and-menu.md](4-interfaces-grid-and-menu.md) has the grid, the menu and culling's side.

## keyboard

src/shared/keyboard/index.ts. KeyNames stays inside, since only ShortcutsPane uses it.

```typescript
export { Shortcut } from './shortcut'
export { ShortcutsPane } from './shortcuts-pane'
export { useBlurOnClick } from './use-blur-on-click'
export { type ShortcutsPaneState, useShortcuts } from './use-shortcuts'
```

## photo-grid

src/shared/photo-grid/index.ts, as it is after the last commit:

```typescript
export { PhotoCell, type PhotoCellState } from './cells/photo-cell'
export { GridListing } from './drawing/grid-listing'
export { GridPlace } from './drawing/grid-place'
export { PhotoMonth } from './drawing/photo-month'
export { PhotoMenu } from './menu/photo-menu'
export { PhotoMenuTarget } from './menu/photo-menu-target'
export { usePhotoMenu } from './menu/use-photo-menu'
export { PhotoGrid, type PhotoGridProps } from './photo-grid'
export type { PhotoSelection } from './selection/use-photo-selection'
export { SizeSlider } from './thumbnails/size-slider'
export { ThumbnailSize } from './thumbnails/thumbnail-size'
export { ThumbnailSizeRepository } from './thumbnails/thumbnail-size-repository'
export { type ThumbnailSizeState, useThumbnailSize } from './thumbnails/use-thumbnail-size'
export { usePhotoGrid } from './use-photo-grid'
export { usePhotoList } from './use-photo-list'
```

PhotoMonth is there for aGridListing (Shared test code), and ThumbnailSizeRepository for a test of the culling grid.

### The Height Of A Cell

src/shared/photo-grid/thumbnails/thumbnail-size.ts. LABELS_HEIGHT leaves this file for photo-cells.tsx (Culling), with its comment.

```typescript
class ThumbnailSize {
  getCellHeight(labelsHeight: number): number {} // replaces the getter cellHeight
}
```

src/shared/photo-grid/drawing/grid-rows.ts. The default of cellHeight was ThumbnailSize.SMALLEST.cellHeight, which is 304. GridScreen.measure (Shared) always passes the height it measured, so only DrawnPhotos.NONE (Shared) and tests use the default.

```typescript
/** Until the grid is measured. */
const UNMEASURED_CELL_HEIGHT = 304

class GridRows {
  // After photoCount, columnCount and monthStarts, which stay. Only the default changes.
  constructor(/* ... */ readonly cellHeight: number = UNMEASURED_CELL_HEIGHT) {}
}
```

### The Selection

src/shared/photo-grid/selection/use-photo-selection.ts. ReplacedPhotos (Culling) fits PhotoReplacements as it is.

```typescript
/** Leads from a photo that another took the place of to the one shown for it. */
export interface PhotoReplacements {
  /** The ID itself when nothing replaced it. */
  find(photoId: string): string
}

interface SelectionPorts {
  startSelectedIds: readonly string[]
  /** A photo that took a selected one's place is selected too. Left out where none is replaced. */
  replacedPhotos?: PhotoReplacements // replaces session
}
```

### The Cell

src/shared/photo-grid/cells/cell-image.tsx gains a prop, which it passes to its PreviewImage too:

```typescript
/** Each page's server has its own addresses for pictures. */
export type GetImageUrl = (photo: Photo, size: GridImageSize) => string

interface CellImageProps {
  photo: Photo
  imageSize: GridImageSize
  getImageUrlFn: GetImageUrl // new, in place of PageApi.getImageUrl (Culling)
}
```

src/shared/photo-grid/cells/photo-cell.tsx is the li of AlbumCell (Culling), with its data-photo-id, aria-current and aria-selected, and a CellImage before its children:

```typescript
/** What the grid knows of a photo it draws. */
export interface PhotoCellState {
  isSelected: boolean
  isFocused: boolean
  imageSize: GridImageSize
}
interface PhotoCellProps extends PhotoCellState {
  photo: Photo
  getImageUrlFn: GetImageUrl
  classNames?: readonly string[] // added to the class every cell has
  children?: ReactNode // what the page says under the picture
}

/** The page's own cell wraps this in memo, so that a grid of thousands redraws only what changed. */
export function PhotoCell(props: PhotoCellProps): ReactNode {}
```

The class has to come out as before, such as "cell grouped group-colour-0 in-group", with single spaces. album-grid.test.tsx:251 compares it whole.
