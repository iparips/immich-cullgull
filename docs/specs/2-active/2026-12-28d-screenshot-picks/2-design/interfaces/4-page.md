---
created: 2026-12-28
updated: 2026-12-28
---

# Page Interfaces

The second commit, but for the parts marked third.

## The Request And The Session

```typescript
// src/wire/models/album-contents.ts
export interface AlbumContents {
  hasMistralKey: boolean // new, set in AlbumRoutes.readAlbum: false when weeklyPicksReader is null
}

// src/page-api/page-api.ts
export class PageApi {
  readWeeklyPicks(screenshots: readonly Photo[], signal: AbortSignal): Promise<WeeklyPicks> {} // new
  private postJson<T>(path: string, body: object, signal?: AbortSignal): Promise<T> {} // gains signal
}

// src/page/session/cull-session.ts
export interface SessionContents {
  hasMistralKey: boolean // new, false in NOTHING_READ_YET
}
```

- PageApi.readWeeklyPicks sends only the id and isEdited of each photo.
- CullSessionRepository.replaceAlbum already passes hasMistralKey on with the other settings.
- These build an AlbumContents or a SessionContents, and gain hasMistralKey beside isTrashOn:
  - src/testUtils/a-cull-session.ts:59
  - src/page/hooks/tests/use-cull-session.test.ts:23
  - src/page/session/tests: cull-session-factory.test.ts:21, mark-saver.test.ts:21, and session-culler.test.ts:26 and 62
  - src/page/session/moves/tests/session-photo-mover.test.ts:18
  - src/page/views/tests: album-view.test.tsx:16, archiving-a-photo.test.tsx:21 and closing-a-group.test.tsx:49
- src/testUtils/a-page-api.ts gains readWeeklyPicks.

## The Hooks

```typescript
// src/page/hooks/use-screen.ts
interface Place {
  screen: 'grid' | 'compare' | 'photo' | 'weekly-picks' // gains the last
  /** Sent to be read, and selected again on going back. Empty after any other view. */
  screenshots: readonly Photo[] // new
}
export function useScreen(session: CullSession): {
  screenshots: readonly Photo[] // new
  showWeeklyPicks: (photoIds: readonly string[]) => void // new
  /** Does nothing once another view shows. */
  closeWeeklyPicks: () => void // new
} {}

// src/page/hooks/grid/use-photo-selection.ts
export function usePhotoSelection(photoIds: readonly string[], startSelectedIds: readonly string[]): PhotoSelection {} // gains startSelectedIds

// src/page/hooks/grid/grid-opener.ts
export interface ScreenOpeners {
  onSummarise: (photoIds: readonly string[]) => void // new, wrapped in buildScreens of use-album-grid.ts as the others are
}
export class GridOpener { summarise(): void {} } // new, passes on the selected IDs

// src/page/hooks/grid/use-album-grid.ts
export interface AlbumGridPorts extends ScreenOpeners {
  /** Selected when the grid opens. */
  startSelectedIds: readonly string[] // new, passed to usePhotoSelection
}

// src/page/hooks/use-copy.ts
export function useCopy(text: string): { state: CopyState; copy: () => Promise<boolean> } {} // third commit, copy returned nothing

// src/page/hooks/weekly-picks/use-weekly-picks.ts
/** Reads on opening, and again on tryAgain. Both values are null while reading. */
export function useWeeklyPicks(api: PageApi, screenshots: readonly Photo[]): { // new
  weeklyPicks: WeeklyPicks | null
  failure: string | null
  tryAgain: () => void
} {}

// src/page/hooks/weekly-picks/picks-markdown.ts
export interface MarkdownEntry { text: string; photoIds: readonly string[] } // new, a pick or a quote
export class PicksMarkdown { // new
  static build(entries: readonly MarkdownEntry[]): string {}
  /** Empty with no picks and no quotes. */
  static buildEntries(weeklyPicks: WeeklyPicks): MarkdownEntry[] {}
}

// src/page/hooks/weekly-picks/picks-report.ts
interface ListCounts { keptCount: number; excludedCount: number }
export class PicksReport { static describe(weeklyPicks: WeeklyPicks, counts: ListCounts): string[] {} } // new

// src/page/hooks/weekly-picks/picks-draft.ts
export class PicksDraft { // new, never changed in place
  readonly weeklyPicks: WeeklyPicks // without the excluded screenshots
  readonly entries: readonly MarkdownEntry[]
  readonly excludedIds: readonly string[]
  static start(weeklyPicks: WeeklyPicks): PicksDraft {}
  get text(): string {}
  get photoIds(): string[] {} // every screenshot not excluded
  write(index: number, text: string): PicksDraft {}
  exclude(photoId: string): PicksDraft {}
}

// src/page/hooks/weekly-picks/screenshot-caption.ts
export class ScreenshotCaption { // new
  constructor(readonly text: string, readonly isListed: boolean) {}
  static build(weeklyPicks: WeeklyPicks, photoId: string): ScreenshotCaption {}
}

// src/page/hooks/weekly-picks/use-focus-after-large.ts
/** Scrolls to the screenshot that was large, and focuses it. Returns the ref for the list. */
export function useFocusAfterLarge(largeId: string | null): RefObject<HTMLUListElement | null> {} // new

// src/page/hooks/move-actions/move-action-factory.ts, third commit
export class MoveActionFactory {
  buildCopyAndDelete(photoIds: readonly string[], hasText: boolean, moveFn: () => void): MoveAction {} // new, "Copy and delete 9", or "Delete 9" with no text, and no number at zero
}

// src/page/hooks/weekly-picks/use-copy-and-delete.ts, third commit
export function useCopyAndDelete(session: CullSession, draft: PicksDraft, onDeleted: () => void): { // new
  action: MoveAction // of the lines' screenshots still in the album and not kept
  hasCopyFailed: boolean
} {}
```

useWeeklyPicks aborts its request on closing, and ignores an answer that comes after that.
