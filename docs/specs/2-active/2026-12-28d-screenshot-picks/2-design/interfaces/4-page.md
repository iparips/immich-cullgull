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
  trash(albumId: string, photoIds: readonly string[]): Promise<MoveOutcome> {} // new, third commit
  readWeeklyPicks(screenshots: readonly Photo[], signal: AbortSignal): Promise<WeeklyPicks> {} // new
  private postJson<T>(path: string, body: object, signal?: AbortSignal): Promise<T> {} // gains signal
}

// src/page/session/cull-session.ts
export interface SessionContents {
  hasMistralKey: boolean // new, false in NOTHING_READ_YET
}
export interface CullSession extends SessionContents {
  /** Trashes these photos, but for the picked and those marked to archive. True when every one went. */
  trashPhotos(photoIds: readonly string[]): Promise<boolean> // new, third commit
}

// src/page/session/moves/move-sender.ts
export class MoveSender {
  /** Null as from MoveSender.applyMarks. */
  trash(photoIds: readonly string[]): Promise<MoveOutcome | null> {} // new, third commit
}

// src/page/session/moves/session-photo-mover.ts
export class SessionPhotoMover {
  trashPhotos(photoIds: readonly string[]): Promise<boolean> {} // new, third commit
}
```

- PageApi.readWeeklyPicks sends only the id and isEdited of each photo.
- CullSessionRepository.replaceAlbum already passes hasMistralKey on with the other settings.
- These build an AlbumContents or a SessionContents and gain hasMistralKey: src/testUtils/a-cull-session.ts:58, src/page/hooks/tests/use-cull-session.test.ts:23, src/page/views/tests/album-view.test.tsx:16, src/page/session/tests/mark-saver.test.ts:26, src/page/session/tests/cull-session-factory.test.ts:19 and src/page/session/moves/tests/session-photo-mover.test.ts:19.
- src/testUtils/a-page-api.ts gains readWeeklyPicks. In the third commit it gains trash, and buildMockChanges in a-cull-session.ts gains trashPhotos, which resolves to true.
- CullSessionFactory.buildMoveChanges passes trashPhotos on, and its MoveChanges type names it.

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
export class PicksMarkdown { // new
  static build(picks: readonly WeeklyPick[]): string {}
  /** The tag line, then one line per pick. build joins them. */
  static buildLines(picks: readonly WeeklyPick[]): string[] {}
}

// src/page/hooks/weekly-picks/picks-report.ts
export class PicksReport { static describe(weeklyPicks: WeeklyPicks, keptCount: number): string[] {} } // new

// src/page/hooks/weekly-picks/use-copy-and-delete.ts, third commit
export function useCopyAndDelete(session: CullSession, picks: readonly WeeklyPick[], onDeleted: () => void): { // new
  photoIds: readonly string[] // those of the picks still in the album and not kept
  hasCopyFailed: boolean
  copyAndDelete: () => Promise<void>
} {}
```

useWeeklyPicks aborts its request on closing, and ignores an answer that comes after that.
