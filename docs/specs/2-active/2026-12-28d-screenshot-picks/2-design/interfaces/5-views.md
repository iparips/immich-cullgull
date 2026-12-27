---
created: 2026-12-28
updated: 2026-12-28
---

# View Interfaces

All under src/page/views, in the second commit but for CopyAndArchiveButton, the third.

```typescript
// grid/weekly-picks-button.tsx
export function WeeklyPicksButton(props: { // new
  session: CullSession
  selectedIds: ReadonlySet<string>
  onSend: (photoIds: readonly string[]) => void
}): JSX.Element | null {}

// grid/album-grid.tsx
interface AlbumGridProps extends AlbumGridPorts {
  onWeeklyPicks: (photoIds: readonly string[]) => void // new, passed through GridToolbar
}

// grid/grid-toolbar.tsx
interface GridToolbarProps extends ListControlsProps {
  onWeeklyPicks: (photoIds: readonly string[]) => void // new
}

// weekly-picks/weekly-picks-view.tsx
export function WeeklyPicksView(props: { // new
  api: PageApi
  session: CullSession
  screenshots: readonly Photo[]
  onClose: () => void
}): JSX.Element {}

// weekly-picks/picks-list.tsx
/** The list, and what was left out of it. */
export function PicksList(props: { session: CullSession; weeklyPicks: WeeklyPicks; onClose: () => void }): JSX.Element {} // new

// weekly-picks/copy-and-archive-button.tsx
export function CopyAndArchiveButton(props: { session: CullSession; picks: readonly WeeklyPick[]; onArchived: () => void }): JSX.Element {} // new

// weekly-picks/sent-screenshots.tsx
/** weeklyPicks is null while they are read, and the captions are left out. */
export function SentScreenshots(props: { screenshots: readonly Photo[]; weeklyPicks: WeeklyPicks | null }): JSX.Element {} // new
```

- In the second commit PicksList takes weeklyPicks alone. The other two props come with the button in the third.
- WeeklyPicksView calls useShortcuts with Escape alone, and shows SentScreenshots in every state.
- CopyAndArchiveButton renders MoveButton, with MoveBlocker.findReason as its blocker.
- AlbumScreen in album-view.tsx renders WeeklyPicksView when the screen is weekly-picks, with useScreen's closeWeeklyPicks as onClose. It gives AlbumGrid the IDs of screenshots as startSelectedIds, and showWeeklyPicks as onWeeklyPicks.
- The tests that render AlbumGrid pass the two new props: album-grid.test.tsx:24, grid-viewing.test.tsx:16, and grid-drawing.test.tsx:39 and 135, all in grid/tests.
