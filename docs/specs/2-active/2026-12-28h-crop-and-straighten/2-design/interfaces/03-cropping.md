---
created: 2026-12-28
updated: 2026-12-28
---

# The Frame, In src/cropping (new)

A package the page and the server both import, so it is free of Bun. Its index exports CropFrame, CropShape and PhotoTurn. Step 3.

```typescript
// src/cropping/photo-turn.ts
/** Every turn and flip Immich holds for a photo, as one flip and one turn. */
export class PhotoTurn implements Turn {
  constructor(readonly isMirrored: boolean, readonly degrees: Turn['degrees']) {}
  static build(edits: readonly PhotoEdit[]): PhotoTurn {}
  /** Its own opposite: from the whole photo's size to the turned one's, and back. */
  turnSize(size: PictureSize): PictureSize {}
  turnArea(area: PixelArea, wholeSize: PictureSize): PixelArea {}
  /** Undoes turnArea. */
  unturnArea(area: PixelArea, wholeSize: PictureSize): PixelArea {}
}
```

```typescript
// src/cropping/crop-frame.ts
export class CropFrame implements CropFrameValues {
  constructor(centreX: number, centreY: number, size: PictureSize, tilt: number) {}
  static from(values: CropFrameValues): CropFrame {}
  static fromArea(area: PixelArea): CropFrame {}
  readonly aspect: number
  moveTo(centreX: number, centreY: number): CropFrame {}
  setTilt(tilt: number): CropFrame {}
  /** Keeps the centre and the shape. */
  setWidth(width: number): CropFrame {}
  /** Keeps the centre, and is as large as the photo allows once fitted. */
  reshape(aspect: number, photo: PictureSize): CropFrame {}
  /** For a picture of another size than Immich gives. */
  scale(factor: number): CropFrame {}
  /** Shrinks and moves it until no corner lies outside the photo. */
  fitInside(photo: PictureSize): CropFrame {}
  /** Whole pixels within the photo. Only for a frame without a tilt. */
  toArea(photo: PictureSize): PixelArea {}
  /** To within half a pixel, and a twentieth of a degree. */
  isSameAs(other: CropFrame): boolean {}
}
```

```typescript
// src/cropping/crop-shape.ts
export type ShapeName = 'Original' | '1:1' | '5:4' | '4:3' | '3:2' | '16:9'
export type FrameOrientation = 'landscape' | 'portrait'

export class CropShape {
  static readonly NAMES: readonly ShapeName[]
  constructor(readonly name: ShapeName, readonly orientation: FrameOrientation) {}
  /** Null when the frame has none of the shapes, to within half a percent. */
  static find(frame: CropFrame, photo: PictureSize): CropShape | null {}
  getAspect(photo: PictureSize): number {}
  /** A square has no orientation to choose. */
  isSquare(photo: PictureSize): boolean {}
}
```

## Culling

Step 3, with PhotoGroup's method in step 4. src/culling/index.ts exports PhotoReplacement. It is a class of its own since CullState has 120 lines of code, the limit.

```typescript
// src/culling/photo-replacement.ts
/** One photo taking another's place, or its own when only edited. */
export class PhotoReplacement {
  constructor(readonly photoId: string, readonly photo: Photo, readonly mark: PhotoMark) {}
  /** Changes nothing when the album does not hold photoId. */
  applyTo(state: CullState): CullState {}
}
```

```typescript
// src/culling/photo-group.ts
class PhotoGroup {
  replacePhoto(fromId: string, toId: string): PhotoGroup {} // new
}
```
