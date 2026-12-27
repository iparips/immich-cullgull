---
created: 2026-12-28
updated: 2026-12-28
---

# View Interfaces

All under src/page/views, in the second commit but for CopyAndDeleteButton, the third.

```typescript
// grid/console/summarise-button.tsx
export function SummariseButton(props: { // new
  session: CullSession
  selectedIds: ReadonlySet<string>
  onSummarise: (photoIds: readonly string[]) => void
}): JSX.Element {}

// grid/album-grid.tsx
interface AlbumGridProps extends AlbumGridPorts {
  onSummarise: (photoIds: readonly string[]) => void // new, passed through GridConsole
}

// grid/console/grid-console.tsx
interface GridConsoleProps {
  onSummarise: (photoIds: readonly string[]) => void // new
}

// sections/act-section.tsx
/** children come after the buttons that move photos. */
export function ActSection(props: { actions: readonly MoveAction[]; children?: ReactNode }): JSX.Element {} // gains children

// weekly-picks/weekly-picks-view.tsx
export function WeeklyPicksView(props: { // new
  api: PageApi
  session: CullSession
  screenshots: readonly Photo[]
  onClose: () => void
}): JSX.Element {}

// weekly-picks/picks-list.tsx
/** The list, and what was left out of it. */
export function PicksList(props: { // new
  session: CullSession
  weeklyPicks: WeeklyPicks
  /** Its pick's line is marked. Null when none is large. */
  largeId: string | null
  onClose: () => void
}): JSX.Element {}

// weekly-picks/copy-and-delete-button.tsx
export function CopyAndDeleteButton(props: { session: CullSession; picks: readonly WeeklyPick[]; onDeleted: () => void }): JSX.Element {} // new

// weekly-picks/sent-screenshots.tsx
/** weeklyPicks is null while they are read, and the captions are left out. */
export function SentScreenshots(props: { // new
  session: CullSession
  screenshots: readonly Photo[]
  weeklyPicks: WeeklyPicks | null
  /** Shown alone, filling the column. All show when null. */
  largeId: string | null
  onEnlarge: (photoId: string | null) => void
}): JSX.Element {}
```

- In the second commit PicksList takes weeklyPicks and largeId alone. The other two props come with the button in the third.
- WeeklyPicksView holds largeId in state. It calls useShortcuts with Escape alone, which clears largeId when one is large and otherwise closes the screen. It shows SentScreenshots in every state.
- CopyAndDeleteButton renders its button with the delete class, and the reason from MoveBlocker.findReason beside it.
- PicksList writes each of PicksMarkdown.buildLines in the pre element as text, with the marked one in a mark element. The line breaks stay, so its text equals PicksMarkdown.build.
- SentScreenshots takes the marks and the names of other albums from the session.
- AlbumScreen in album-view.tsx renders WeeklyPicksView when the screen is weekly-picks, with useScreen's closeWeeklyPicks as onClose. It gives AlbumGrid the IDs of screenshots as startSelectedIds, and showWeeklyPicks as onSummarise.
- The tests that render AlbumGrid pass the two new props: album-grid.test.tsx:24, grid-viewing.test.tsx:16, and grid-drawing.test.tsx:39 and 135, all in grid/tests.
