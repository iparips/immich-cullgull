---
created: 2026-12-28
updated: 2026-12-28
---

# View Interfaces

All under src/page/views, in the second commit but for CopyAndDeleteSection, the third.

```typescript
// grid/console/summarise-button.tsx
export function SummariseButton(props: { session: CullSession; grid: AlbumGridState }): JSX.Element {} // new

// sections/commit-section.tsx
/** children come after the buttons that move photos. */
export function CommitSection(props: { actions: readonly MoveAction[]; children?: ReactNode }): JSX.Element {} // gains children

// weekly-picks/weekly-picks-view.tsx
export function WeeklyPicksView(props: { // new
  api: PageApi
  session: CullSession
  screenshots: readonly Photo[]
  onClose: () => void
}): JSX.Element {}

// weekly-picks/weekly-picks-toolbar.tsx
export function WeeklyPicksToolbar(props: { // new
  session: CullSession
  /** Such as "Cancel" or "Back to the grid (Esc)". */
  closeLabel: string
  onClose: () => void
  pane: ShortcutsPaneState
  /** The Commit section, once there is a list. */
  children?: ReactNode
}): JSX.Element {}

// weekly-picks/copy-and-delete-section.tsx
/** The Commit section, and that the copy failed. */
export function CopyAndDeleteSection(props: { // new
  session: CullSession
  lines: readonly MarkdownLine[]
  onDeleted: () => void
}): JSX.Element {}

// weekly-picks/picks-list.tsx
/** The list, and what was left out of it. */
export function PicksList(props: { // new
  session: CullSession
  weeklyPicks: WeeklyPicks
  /** Its line is marked. Null when none is large. */
  largeId: string | null
}): JSX.Element {}

// weekly-picks/sent-screenshot.tsx
/** One of them, with its caption once weeklyPicks is there. */
export function SentScreenshot(props: { // new
  session: CullSession
  photo: Photo
  weeklyPicks: WeeklyPicks | null
  onPress: () => void
}): JSX.Element {}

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

- GridConsole passes SummariseButton to CommitSection as its child. The other views give it none.
- SummariseButton calls GridOpener.summarise, and shows a missing key in a span of class blocker.
- WeeklyPicksView holds largeId in state, and shows SentScreenshots in every state of the reading. It calls useShortcuts with two: Escape, which clears largeId when one is large and otherwise closes the screen, and z, which undoes.
- WeeklyPicksToolbar ends with UndoSection. Its "Shortcuts (?)" button has the class link, as in the other toolbars.
- PicksList writes each line's text in the pre element, with the marked one in a mark element. The line breaks stay, so its text equals PicksMarkdown.build.
- SentScreenshots takes the marks and the names of other albums from the session.
- AlbumScreen in album-view.tsx renders WeeklyPicksView, through WeeklyPicksScreen (new) in the same file, since it is at its 60 lines. It goes under the header and the message, when the screen is weekly-picks. closeWeeklyPicks is its onClose. It gives AlbumGrid the IDs of screenshots as startSelectedIds, and showWeeklyPicks as onSummarise.
- Every test that renders AlbumGrid spreads albumGridProps in src/testUtils/album-grid-props.ts, which gains startSelectedIds, empty, and onSummarise, a mock.
