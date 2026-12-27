---
created: 2026-12-27
updated: 2026-12-27
---

# View Interfaces

```typescript
// src/page/hooks/side-by-side/finish-label.ts, new
class FinishLabel {
  static describe(rest: GroupRest): string {}
}

// src/page/views/side-by-side/archive-button.tsx
function ArchiveButton(props: { isToArchive: boolean }): JSX.Element {} // was isArchived. Reads "To archive" when on

// src/page/views/grid/move-button.tsx, new
interface MoveButtonProps {
  label: string
  /** Null when it may be pressed. */
  blocker: string | null
  isDelete: boolean // gives it the delete class
  onMove: () => void
}
function MoveButton(props: MoveButtonProps): JSX.Element {}

// src/page/views/grid/archive-marked-button.tsx, new. Missing when no photo is marked
function ArchiveMarkedButton(props: { session: CullSession }): JSX.Element | null {}

// src/page/views/grid/archive-selected-button.tsx, new. Missing when none is selected
interface ArchiveSelectedButtonProps {
  session: CullSession
  selectedIds: ReadonlySet<string>
}
function ArchiveSelectedButton(props: ArchiveSelectedButtonProps): JSX.Element | null {}

// src/page/views/grid/grid-toolbar.tsx
interface GridToolbarProps {
  selectedIds: ReadonlySet<string> // replaces selectedCount. AlbumGrid passes grid.selection.selectedIds
}

// src/page/views/undo-button.tsx, was undo-trash-button.tsx
function UndoButton(props: { session: CullSession }): JSX.Element | null {}
```

- The labels are "Archive the 2 marked" and "Archive the 3 selected". TrashCulledButton renders MoveButton too, unchanged in looks.
- PhotoTile, AlbumCell and their callers rename isArchived to isToArchive. AlbumCell's label reads "To archive", and the CSS class archived becomes to-archive.
- CompareToolbar shows FinishLabel.describe on its last button. It has the delete class only when the press deletes something.
- TrashUnpickedButton passes MoveBlocker the ownReason "Pick a photo to keep first" when there is no pick.
- GroupComparison.finish calls CullSession.finishGroup, and SelectionComparison.finish calls CullSession.finishPhotos.
