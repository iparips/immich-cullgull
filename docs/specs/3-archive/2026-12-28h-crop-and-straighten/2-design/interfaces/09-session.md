---
created: 2026-12-28
updated: 2026-12-28
---

# Session And Address Types

## The Session

Step 3, but for ReplacedPhotos in step 4. The new classes are in src/page/session/crops.

```typescript
// src/page/session/crops/crop-step.ts
/** One saved crop, and what takes it back. */
export class CropStep {
  /** photoId is the photo's ID since the crop. */
  constructor(readonly photoId: string, readonly request: CropUndoRequest) {}
  /** The original's mark, or the photo's own after an edit. */
  getMarkAfterUndo(album: CullAlbum): PhotoMark {}
}

// src/page/session/crops/crop-blocker.ts
export class CropBlocker {
  /** "Saving", "Saving marks", "Changing an album", or null when a crop may be saved or undone. */
  static findReason(contents: SessionContents): string | null {}
}

// src/page/session/crops/session-cropper.ts
export class SessionCropper {
  constructor(private readonly api: PageApi, openAlbumId: string, private readonly sessionRepository: CullSessionRepository, private readonly albumReloader: AlbumReloader) {}
  /** Does nothing while CropBlocker has a reason. A refusal goes into the session's message. */
  save(photoId: string, frame: CropFrameValues): Promise<void> {}
  undo(step: CropStep): Promise<void> {}
}

// src/page/session/crops/replaced-photos.ts
/** Leads from a photo that was replaced to the one shown for it. */
export class ReplacedPhotos {
  constructor(private readonly nextIds: ReadonlyMap<string, string> = new Map()) {}
  /** Drops any lead from toId, so that no two leads form a circle. */
  replace(fromId: string, toId: string): ReplacedPhotos {}
  /** The ID itself when nothing replaced it. */
  find(photoId: string): string {}
}
```

```typescript
// src/page/session/cull-session.ts
interface SessionContents {
  replacedPhotos: ReplacedPhotos // new, step 4
}
interface CullSession {
  /** Crops the photo, which another one may replace. Does nothing while the session is busy. */
  saveCrop(photoId: string, frame: CropFrameValues): Promise<void> // new
}
```

replacedPhotos starts empty in NOTHING_READ_YET, and in aCullSession of src/testUtils/a-cull-session.ts, which also gains a mock saveCrop. SessionContents has no other construction site. SessionCropper builds a CropSwapper (new), in crop-swapper.ts beside it, whose swapIn and swapBack show each outcome in one change.

## Undo

```typescript
// src/page/session/undo/undo-history.ts
type UndoStep = PhotoMove | CullStep | AlbumRemoval | CropStep // gains CropStep
class UndoHistory {
  static describe(step: UndoStep): string {} // "crop" for a CropStep
  dropFrom(step: PhotoMove | CropStep): UndoHistory {} // gains CropStep
}

// src/page/session/undo/undo-blocker.ts
class UndoBlocker {
  static isBlocked(contents: SessionContents, step: UndoStep): boolean {} // for a CropStep, whether CropBlocker has a reason
}

// src/page/session/undo/session-undoer.ts
/** One per kind of step. */
export interface StepUndoers {
  culler: SessionCuller
  moveUndoer: PhotoMoveUndoer
  albumRemover: SessionAlbumRemover
  cropper: SessionCropper // step 3
}
class SessionUndoer {
  constructor(private readonly sessionRepository: CullSessionRepository, private readonly undoers: StepUndoers) {} // step 2: one object in place of three
}
```

SessionUndoer is built in one place, CullSessionFactory.buildMarkChanges, which moves in step 2:

```typescript
// src/page/session/mark-changes-factory.ts
export type MarkChanges = Pick<CullSession, 'toggleMark' | 'cull' | 'toggleFavourite' | 'undo' | 'saveCrop'> // saveCrop from step 3

export class MarkChangesFactory {
  static build(api: PageApi, albumId: string, sessionRepository: CullSessionRepository, albumRemover: SessionAlbumRemover): MarkChanges {}
}
```

CullSessionFactory.buildChanges is its one caller. The label in UndoShortcut.build becomes "Undo the last cull, delete, archive, removal or crop".

## The Address

Step 4.

```typescript
// src/page/address/album-address.ts
class AlbumAddress {
  /** The same address when no ID in it changes. Only for the photo and comparison views. */
  replacePhotos(findIdFn: (photoId: string) => string): AlbumAddress {} // new
}

// src/page/hooks/address/use-replaced-address.ts
/** Puts the photos that replaced others into the address, before anything shows. */
export function useReplacedAddress(navigation: AlbumNavigation, replacedPhotos: ReplacedPhotos): AlbumNavigation {}
```

ShownView, in album-screen.tsx, passes what it returns to useScreen in place of navigation, since useScreen is at the limit of 20 lines. The hook replaces the address in a layout effect, and passes on the notice that shows.

useGridPlace(lastView, replacedPhotos: ReplacedPhotos) gains the second parameter, and leads startSelectedIds through it. useScreen is its one caller. dropGoneViewed in use-screen.ts takes the session in place of its album. It leads viewedId through ReplacedPhotos.find first, then drops it when that photo has gone.
