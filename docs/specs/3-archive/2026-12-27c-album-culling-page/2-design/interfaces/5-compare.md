---
created: 2026-12-27
updated: 2026-12-27
---

# Compare Interfaces

Showing and loading a group, in src/compare/:

```typescript
interface Size { width: number; height: number } // size.ts

// viewport.ts: offsets are in long edges, per the loading and zoom design
class Viewport {
  static readonly WHOLE_PHOTO: Viewport // zoom 1, no offset
  constructor(readonly zoom: number, readonly offsetX: number, readonly offsetY: number) {}
  zoomAround(factor: number, point: { x: number; y: number }, maxZoom: number): Viewport {} // point is from the photo's centre
  moveBy(x: number, y: number): Viewport {}
}

// photo-placement.ts
class PhotoPlacement {
  constructor(photo: Size, tile: Size, baseLongEdge: number) {}
  static getBaseLongEdge(photos: readonly Size[], tile: Size): number {}
  static getMaxZoom(photos: readonly Size[], baseLongEdge: number, pixelRatio: number): number {}
  getTransform(viewport: Viewport, layerWidth: number): string {} // a CSS transform for a layer that many pixels wide
  getDrawnWidth(viewport: Viewport): number {} // in CSS pixels
}

// tile-grid.ts
class TileGrid {
  static getColumnCount(photos: readonly Size[], area: Size): number {}
}

// pixel-budget.ts
class PixelBudget {
  static allocate(photos: readonly Size[], budget: number): Size[] {} // the size to open each photo at
}

// decoded-photo.ts
class DecodedPhoto {
  constructor(readonly full: HTMLCanvasElement, readonly half: HTMLCanvasElement) {}
  release(): void {}
}

// layer-chooser.ts
type Layer = 'preview' | 'half' | 'full'
class LayerChooser {
  static choose(neededWidth: number, previewWidth: number, decoded: DecodedPhoto | null): Layer {}
}

// photo-decoder.ts
class PhotoDecoder {
  static decode(file: Blob, size: Size): Promise<DecodedPhoto> {}
}

// full-size-photo.ts: one photo's file and opened pixels, held by FullSizeLoader
class FullSizePhoto {
  constructor(readonly photo: Photo) {}
  keepFile(file: Blob): void {}
  getFile(): Blob | null {}
  getDecoded(): DecodedPhoto | null {}
  getStatus(): FullSizeStatus {}
  needsOpening(share: Size): boolean {} // unopened, or its share grew by a quarter or reached true size
  isOver(share: Size): boolean {}
  replaceDecoded(decoded: DecodedPhoto, openedSize: Size): void {}
  markFailed(): void {}
  release(): void {}
}

// full-size-loader.ts: one per open group
const DOWNLOADS_AT_ONCE = 4
const DECODES_AT_ONCE = 2
type FullSizeStatus = 'loading' | 'ready' | 'reduced' | 'preview-only' | 'failed' // reduced: opened below true size to fit the budget
interface FullSizePorts {
  downloadFn: (photo: Photo, signal: AbortSignal) => Promise<Blob>
  decodeFn: (file: Blob, size: Size) => Promise<DecodedPhoto>
  onChange: () => void
}
class FullSizeLoader {
  constructor(ports: FullSizePorts, budget: number) {}
  open(photos: readonly Photo[]): void {}
  setShown(photoIds: readonly string[]): void {}
  getStatus(photoId: string): FullSizeStatus {}
  getDecoded(photoId: string): DecodedPhoto | null {}
  close(): void {}
}
```
