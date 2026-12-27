---
created: 2026-12-28
updated: 2026-12-28
---

# View Interfaces

All under src/page/views.

## Shared Sections

A new folder, sections.

```typescript
// sections/control-section.tsx
type ControlKind = 'View' | 'Plan' | 'Act' | 'Undo'
export function ControlSection(props: { kind: ControlKind; children: ReactNode }): JSX.Element {} // new

// sections/photo-plan-section.tsx
interface PhotoPlanSectionProps { // new
  /** Null when there is no photo to mark. */
  mark: PhotoMark | null
  onToggle: (mark: ToggledMark) => void
  /** The button that takes the photo out, side by side. */
  children?: ReactNode
}

// sections/act-section.tsx
export function ActSection(props: { actions: readonly MoveAction[] }): JSX.Element {} // new

// sections/undo-section.tsx
/** children come before the undo button. */
export function UndoSection(props: { session: CullSession; children?: ReactNode }): JSX.Element {} // new

// sections/undo-button.tsx, moved from the folder above
export function UndoButton(props: { session: CullSession }): JSX.Element {} // disabled as "Undo delete or archive" with nothing to undo, where it was missing
```

ControlSection is a section element with an h2 and a data-kind, which styles.css reads.

## The Album View

```typescript
// album-header.tsx
export function AlbumHeader(props: { name: string; hasAlbumsLink: boolean }): JSX.Element {} // new

// shortcuts-pane.tsx
/** Draws nothing while closed. */
export function ShortcutsPane(props: ShortcutsPaneState): JSX.Element | null {} // new
```

- AlbumView renders AlbumHeader and "Reading photos" until there is a session. After that AlbumScreen renders the header, and the message outside the grid.
- AlbumScreen holds one GridArrangement in state, in place of isUnpickedOnly and year. It calls useBlurOnClick.
- CompareView's key is unchanged.

## The Grid

A new folder, grid/console, for everything beside the photos.

```typescript
// grid/album-grid.tsx
interface AlbumGridProps extends AlbumGridPorts {
  canDeleteUnpicked: boolean // onYearChange has gone, see AlbumGridPorts
}

// grid/photo-cells.tsx
interface PhotoCellsProps {
  listing: GridListing // replaces listed and photoIds
  returnPlace: GridPlace | null // new
}

// grid/month-heading.tsx
export function MonthHeading(props: { label: string }): JSX.Element {} // new, a list item holding an h2

// grid/console/grid-console.tsx
interface GridConsoleProps { // new
  session: CullSession
  arrangement: GridArrangement
  onArrange: (arrangement: GridArrangement) => void
  canDeleteUnpicked: boolean
  /** What useAlbumGrid returns. */
  grid: AlbumGridState
}

// grid/console/open-buttons.tsx, view-section.tsx, mark-filter-buttons.tsx, plan-selected-section.tsx
// new, each a part of GridConsole that takes what it shows from the same props

// grid/console/list-controls.tsx, moved from grid
```

- AlbumGridState (new) is ReturnType of useAlbumGrid, exported from grid/use-album-grid.ts.
- PhotoCells keeps its key of order and year.
- These go: grid-toolbar.tsx, move-button.tsx, and the four files archive-marked-button.tsx, archive-selected-button.tsx, trash-culled-button.tsx and trash-unpicked-button.tsx. ActSection does their work.

## The Other Two Views

```typescript
// photo/photo-toolbar.tsx
interface PhotoToolbarProps {
  photo: Photo // new, for its mark and whether it is a favourite
  pane: ShortcutsPaneState // new
}

// side-by-side/compare-toolbar.tsx
interface CompareToolbarProps {
  session: CullSession // new, for the marks and the undo
  pane: ShortcutsPaneState // new
}

// side-by-side/photo-tile.tsx
interface PhotoTileProps {
  /** False where the menu above holds them. */
  hasMarkButtons: boolean // new
}
```

- CompareView passes hasMarkButtons as true, and PhotoView as false.
- PhotoActions.toggleMark(mark) replaces PhotoActions.togglePick, PhotoActions.toggleCull and PhotoActions.toggleArchive. The click handler in usePhotoView goes.
