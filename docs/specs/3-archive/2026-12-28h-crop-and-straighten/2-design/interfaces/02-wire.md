---
created: 2026-12-28
updated: 2026-12-28
---

# What The Page And Its Server Send

## Models In src/wire/models

Step 1, the version of an edited photo's pictures. Photo is built in PhotoBuilder (new) and in src/testUtils/a-photo.ts, which gives null.

```typescript
// src/wire/models/photo.ts
interface Photo {
  /** Changes whenever Immich redraws an edited photo. Null for an unedited one. */
  pictureVersion: string | null // new
}
```

Step 3, what the tool needs to open.

```typescript
// src/wire/models/crops/crop-start.ts
export interface PictureSize { width: number; height: number }

/** Whole pixels, from the top left corner. */
export interface PixelArea extends PictureSize { x: number; y: number }

/** A flip from left to right, and then a turn clockwise. */
export interface Turn { isMirrored: boolean; degrees: 0 | 90 | 180 | 270 }

/** In pixels of the photo after its turn and before its tilt. */
export interface CropFrameValues extends PictureSize {
  centreX: number
  centreY: number
  /** Degrees clockwise. */
  tilt: number
}

export interface CropStart {
  /** Of the whole photo, after its turn. */
  size: PictureSize
  turn: Turn
  /** Null when the photo has no crop. */
  savedFrame: CropFrameValues | null
  isLivePhoto: boolean
}
```

Step 3, an edit as Immich takes and gives it.

```typescript
// src/wire/models/crops/photo-edit.ts
export type PhotoEdit =
  | { action: 'crop'; parameters: PixelArea }
  | { action: 'rotate'; parameters: { angle: number } }
  | { action: 'mirror'; parameters: { axis: 'horizontal' | 'vertical' } }
```

Step 3, saving and undoing. The replacement kind and ReplacedOriginal come in step 4.

```typescript
// src/wire/models/crops/crop-requests.ts
export interface CropRequest {
  frame: CropFrameValues
  /** What the page shows for the photo. */
  mark: PhotoMark
}

export interface ReplacedOriginal {
  photoId: string
  /** Those the new photo joined, which the original left. */
  albums: readonly NamedAlbum[]
  isFavourite: boolean
  mark: PhotoMark
}

/** What to send to take a crop back. */
export type CropUndoRequest =
  | { kind: 'edit'; edits: readonly PhotoEdit[] }
  | { kind: 'replacement'; original: ReplacedOriginal }

export interface CropOutcome {
  /** As Immich now has it. Its ID is another one when the crop made a new photo. */
  photo: Photo
  undo: CropUndoRequest
  /** What was left undone, or null. */
  failure: string | null
}

export type UndoneCrop = Pick<CropOutcome, 'photo' | 'failure'>
```

## Requests In src/page-api

Steps 1 and 3. PageApi.readCropStart, PageApi.saveCrop and PageApi.undoCrop go to the routes in [08-routes-and-wiring.md](08-routes-and-wiring.md).

```typescript
// src/page-api/page-api.ts
class PageApi {
  readCropStart(photoId: string, signal: AbortSignal): Promise<CropStart> {} // new
  saveCrop(photoId: string, request: CropRequest): Promise<CropOutcome> {} // new
  undoCrop(photoId: string, request: CropUndoRequest): Promise<UndoneCrop> {} // new
  /** Without its crop, turn or flip, whatever the photo has. */
  static getWholePreviewUrl(photoId: string): string {} // new
  static getImageUrl(photo: Photo, size: ImageSize): string {} // adds v=pictureVersion when edited
}
```

src/testUtils/a-page-api.ts gains a spy for each of the three requests.
