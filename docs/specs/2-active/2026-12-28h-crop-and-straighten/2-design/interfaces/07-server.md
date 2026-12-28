---
created: 2026-12-28
updated: 2026-12-28
---

# Server Types

The classes are in src/server/crops, and those of step 4 in its folder replacing, since a package holds ten files at most. src/server/index.ts exports CropService and every class CropServiceFactory builds for it.

## Saving A Crop

Step 3.

```typescript
// src/server/crops/crop-refusal.ts
export class CropRefusal extends Error {}

// src/server/crops/crop-source-reader.ts
export interface CropSource { details: AssetDetails; wholeSize: PictureSize; edits: readonly PhotoEdit[]; turn: PhotoTurn }

export class CropSourceReader {
  constructor(private readonly assetReader: AssetReader, private readonly editRepository: EditRepository) {}
  /** Reads the edits of an edited photo only. Throws CropRefusal for one that is uncroppable or has no size. */
  read(photoId: string): Promise<CropSource> {}
}

// src/server/crops/redraw-waiter.ts
export class RedrawWaiter {
  constructor(private readonly assetReader: AssetReader) {}
  /** Sends the change, then waits. isRedrawn is false when the time ran out. */
  run(before: AssetDetails, sendFn: () => Promise<void>): Promise<{ photo: Photo; isRedrawn: boolean }> {}
}

// src/server/crops/photo-editor.ts
export class PhotoEditor {
  constructor(private readonly editRepository: EditRepository, private readonly redrawWaiter: RedrawWaiter) {}
  save(source: CropSource, frame: CropFrame): Promise<CropOutcome> {}
  undo(before: AssetDetails, edits: readonly PhotoEdit[]): Promise<UndoneCrop> {}
}

// src/server/crops/crop-service.ts
export class CropService {
  constructor(private readonly sourceReader: CropSourceReader, private readonly editor: PhotoEditor, private readonly replacer: PhotoReplacer) {} // replacer from step 4
  readStart(photoId: string): Promise<CropStart> {}
  save(photoId: string, request: CropRequest): Promise<CropOutcome> {}
  undo(photoId: string, request: CropUndoRequest): Promise<UndoneCrop> {}
}
```

Polling goes beside ConcurrencyLimiter, since step 4 uses it too.

```typescript
// src/concurrency/poller.ts, exported from its index
export class Poller {
  constructor(private readonly limitMs: number) {}
  /** Reads every 500 ms. Returns the last value read, done or not. */
  poll<T>(readFn: () => Promise<T>, isDoneFn: (value: T) => boolean): Promise<T> {}
}
```

## Replacing A Photo

Step 4.

```typescript
// src/server/crops/replacing/levelled-photo-maker.ts
export class LevelledPhotoMaker {
  constructor(private readonly imageReader: ImageReader) {}
  /** Throws CropRefusal when Immich has no full-size picture. */
  make(source: CropSource, frame: CropFrame): Promise<LevelledPhoto> {}
}

// src/server/crops/replacing/new-photo-repository.ts
export class NewPhotoRepository {
  constructor(private readonly uploader: AssetUploader, private readonly assetReader: AssetReader, private readonly assetTrasher: AssetTrasher) {}
  upload(photo: LevelledPhoto, original: AssetDetails): Promise<string> {}
  /** Throws CropRefusal after 60 seconds, and when the new photo has another owner than the original. */
  waitUntilRead(photoId: string, original: AssetDetails): Promise<AssetDetails> {}
  /** What to add to the message: nothing, or that the photo is still in Immich. */
  discard(photoId: string, fileName: string): Promise<string> {}
  /** Throws CropRefusal when Immich's trash is off. */
  requireTrash(): Promise<void> {}
  trash(photoId: string): Promise<void> {}
  /** For PhotoReplacer.undo, which returns the original. */
  read(photoId: string): Promise<Photo> {}
}

// src/server/crops/replacing/details-copier.ts
export class DetailsCopier {
  constructor(private readonly albumReader: AlbumReader, private readonly albumWriter: AlbumWriter, private readonly markRepository: MarkRepository, private readonly lookedAtRepository: PhotoIdRepository) {}
  /** Returns the albums joined. Throws CropRefusal when one refuses the photo. */
  copy(original: AssetDetails, newId: string, mark: PhotoMark): Promise<NamedAlbum[]> {}
}

// src/server/crops/replacing/original-retirer.ts
export class OriginalRetirer {
  constructor(private readonly archiveRepository: ArchiveRepository, private readonly markRepository: MarkRepository, private readonly albumWriter: AlbumWriter, private readonly assetReader: AssetReader) {}
  /** Throws while the original is unchanged. Afterwards returns what was left undone, or null. */
  retire(photoId: string, albums: readonly NamedAlbum[]): Promise<string | null> {}
  /** Returns the albums it could not go back to, by name. */
  reinstate(original: ReplacedOriginal): Promise<string[]> {}
}

// src/server/crops/replacing/unknown-outcome.ts
/** The original may or may not be archived, so the new photo has to stay. Only PhotoReplacer.save sees it, and throws a CropRefusal. */
export class UnknownOutcome extends Error {}

// src/server/crops/replacing/photo-replacer.ts
export class PhotoReplacer {
  constructor(private readonly maker: LevelledPhotoMaker, private readonly newPhotos: NewPhotoRepository, private readonly copier: DetailsCopier, private readonly retirer: OriginalRetirer) {}
  save(source: CropSource, frame: CropFrame, mark: PhotoMark): Promise<CropOutcome> {}
  undo(newId: string, original: ReplacedOriginal): Promise<UndoneCrop> {}
}
```
