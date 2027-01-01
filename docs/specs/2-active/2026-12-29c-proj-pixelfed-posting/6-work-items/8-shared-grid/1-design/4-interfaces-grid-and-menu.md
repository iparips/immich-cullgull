---
created: 2027-01-01
updated: 2027-01-01
---

# Interfaces: Grid, Menu And Culling's Side

Follows [3-interfaces.md](3-interfaces.md).

## PhotoGrid

src/shared/photo-grid/photo-grid.tsx is the ul of PhotoCells (Culling), with getMonthLabels, getListStyle and the month headings:

```typescript
export interface PhotoGridProps
  extends Pick<ComponentProps<'ul'>, 'onClick' | 'onDoubleClick' | 'onContextMenu'> {
  listRef: RefObject<HTMLUListElement | null>
  listing: GridListing
  selectedIds: ReadonlySet<string>
  focusedId: string | null
  returnPlace: GridPlace | null
  thumbnailSize: ThumbnailSize
  /** The room under each picture for what the page says there, with the cell's own edges. */
  labelsHeight: number
  /** Draws a PhotoCell with what the page shows of the photo. */
  renderCellFn: (photo: Photo, cell: PhotoCellState) => ReactNode
}

/** The photos near the window, under their months. It leaves room for the others. */
export function PhotoGrid(props: PhotoGridProps): ReactNode {}
```

PhotoGrid sets the key of each photo, on the Fragment that holds its heading and its cell.

## usePhotoGrid

src/shared/photo-grid/use-photo-grid.ts takes buildRowPorts and useReturnPlace from use-album-grid.ts (Culling), and the Shift and arrows shortcut from its buildGridShortcuts:

```typescript
interface PhotoGridPorts {
  /** The first photo with the focus. The first listed when null. */
  initialId: string | null
  /** Takes the focus whenever it changes, but not at the start. */
  startId: string | null
  /** Selected when the grid opens. */
  startSelectedIds: readonly string[]
  replacedPhotos?: PhotoReplacements
  /** Where the grid was when the user left it, or null to start afresh. */
  returnPlace: GridPlace | null
}

/** The focus and the selection of a grid of photos, and the arrows that move them. */
export function usePhotoGrid(
  listing: GridListing,
  ports: PhotoGridPorts,
): {
  list: ReturnType<typeof usePhotoList>
  selection: PhotoSelection
  /** The arrows, then Shift and the arrows, as the pane lists them. */
  arrowShortcuts: readonly Shortcut[]
  /** Null once the grid has shown. */
  returnPlace: GridPlace | null
} {}
```

The return type is inferred in the code, and written out here for the reader.

## PhotoMenu

src/shared/photo-grid/menu/photo-menu.tsx is the dialog of AlbumMenu (Culling), with useModal (Shared) and the press outside that closes it:

```typescript
interface PhotoMenuProps {
  /** Names the photos it acts on, as its heading and for screen readers. */
  heading: string
  target: PhotoMenuTarget
  onClose: () => void
  /** What the page offers to do with the photos. */
  children: ReactNode
}

/** A menu that opens where the photo was right-clicked. Escape or a press outside closes it. */
export function PhotoMenu(props: PhotoMenuProps): ReactNode {}
```

Its classes are photo-menu and photo-menu-content, where AlbumMenu (Culling) has album-menu and album-menu-content.

## What Changes In Culling

Every name here is Culling's, but for usePhotoGrid, PhotoGrid, PhotoCell, PhotoMenu and usePhotoMenu (Shared, new).

No component that another culling file uses changes its props, but for the renamed type of AlbumMenu's target.

- useAlbumGrid calls usePhotoGrid in place of usePhotoList and usePhotoSelection. It passes startSelectedIds and returnPlace from its ports, initialId and startId as it finds them now, and session.replacedPhotos. It gives useShortcuts the arrowShortcuts, then those of GridActions.buildShortcuts. What it returns stays the same.
- PhotoCells keeps getGroupIndexes, and draws a PhotoGrid whose renderCellFn returns an AlbumCell. Its props become Omit<PhotoGridProps, 'labelsHeight' | 'renderCellFn'> with the session.
- AlbumCell draws a PhotoCell around its marks, name and size. It passes PageApi.getImageUrl, which is static, so the function is the same one each time. AlbumCellProps extends PhotoCellState, and is no longer exported.
- AlbumMenu draws a PhotoMenu around what it offers.
- AlbumScreen, which opens AlbumMenu over an opened photo, changes its imports, then the hook's name. It still selects no photo.

The sites that use what changed:

| What changes                                   | Used today in                                                     | After                                                                                     |
|------------------------------------------------|-------------------------------------------------------------------|-------------------------------------------------------------------------------------------|
| CellImage gains getImageUrlFn                  | AlbumCell (Culling)                                               | PhotoCell (Shared, new), which AlbumCell gives it                                         |
| usePhotoSelection takes replacedPhotos         | useAlbumGrid (Culling)                                            | usePhotoGrid (Shared, new), which useAlbumGrid gives session.replacedPhotos               |
| ThumbnailSize.cellHeight becomes getCellHeight | getListStyle of PhotoCells (Culling), and the default in GridRows | getListStyle of PhotoGrid (Shared, new), given labelsHeight. GridRows has its own default |
| useAlbumMenu becomes usePhotoMenu              | AlbumGrid and AlbumScreen (Culling)                               | The same two, with the same arguments                                                     |
