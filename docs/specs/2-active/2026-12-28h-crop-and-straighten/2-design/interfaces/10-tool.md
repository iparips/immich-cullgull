---
created: 2026-12-28
updated: 2026-12-28
---

# Crop Tool Types

Step 3, but for what names the tilt or the slider, which is step 4.

## State, In src/page/hooks/crop

```typescript
// src/page/hooks/crop/crop-draft.ts
/** The frame asked for, and the one shown, which has no blank corner. */
export class CropDraft {
  constructor(private readonly start: CropStart, private readonly wanted: CropFrame) {}
  static open(start: CropStart): CropDraft {}
  readonly frame: CropFrame
  /** Null when the frame has none of the shapes. */
  readonly shape: CropShape | null
  readonly isChanged: boolean
  /** Whether saving makes a new photo. */
  readonly makesNewPhoto: boolean
  /** The least width, in the photo's pixels, that zooming in may reach. */
  readonly smallestWidth: number
  setFrame(frame: CropFrame): CropDraft {}
  /** Held within 45 degrees either way, and rounded to a tenth. */
  setTilt(tilt: number): CropDraft {}
  chooseShape(name: ShapeName): CropDraft {}
  chooseOrientation(orientation: FrameOrientation): CropDraft {}
  zoomBy(factor: number): CropDraft {}
  reset(): CropDraft {}
}

// src/page/hooks/crop/crop-placement.ts
/** Between the frame, in the photo's pixels, and react-easy-crop, in the screen's. */
export class CropPlacement {
  /** media is the image at zoom 1, before its turn. frameSize is the frame on the screen. */
  constructor(private readonly start: CropStart, private readonly media: PictureSize, private readonly frameSize: PictureSize) {}
  getCrop(frame: CropFrame): { x: number; y: number } {}
  getZoom(frame: CropFrame): number {}
  /** How far the frame shown can zoom out and in. */
  getZoomRange(draft: CropDraft): { minZoom: number; maxZoom: number } {}
  getTransform(frame: CropFrame): string {}
  /** Where the user dragged the photo to. Takes the frame shown. */
  drag(frame: CropFrame, crop: { x: number; y: number }): CropFrame {}
  /** Keeps the library's crop, which it moves by itself to zoom at the pointer. */
  zoom(frame: CropFrame, zoom: number): CropFrame {}
}

// src/page/hooks/crop/crop-actions.ts
export class CropActions {
  constructor(private readonly session: CullSession, private readonly photo: Photo, private readonly changeFn: (changeDraftFn: (draft: CropDraft) => CropDraft) => void, private readonly onClose: () => void) {}
  /** Why the draft may not be saved, or null. */
  findBlocker(draft: CropDraft | null): string | null {}
  save(draft: CropDraft | null): void {}
  buildShortcuts(draft: CropDraft | null): readonly Shortcut[] {}
}
```

```text
crop = the photo's centre less the frame's centre, turned by the tilt, times scale
scale = frameSize.width / frame.width, in screen pixels per photo pixel
zoom = scale * the whole photo's width before its turn / media.width
```

## Hooks

```typescript
// src/page/hooks/crop/use-crop-start.ts
export function useCropStart(api: PageApi, photoId: string): { start: CropStart | null; failure: string | null } {}
// src/page/hooks/crop/use-frame-size.ts, watches the area with a ResizeObserver
export function useFrameSize(area: RefObject<HTMLElement | null>, aspect: number): PictureSize {}
// src/page/hooks/crop/use-tilting.ts, true for one second after the tilt changes
export function useTilting(tilt: number): boolean {}
// src/page/hooks/crop/use-crop-tool.ts, all that CropView shows
export function useCropTool(ports: CropToolPorts): CropTool {}
export interface CropToolPorts { api: PageApi; session: CullSession; photo: Photo; onClose: () => void }
// src/page/hooks/photo/use-cropping.ts
export function useCropping(): { isCropping: boolean; open: () => void; close: () => void } {}
```

CropTool is the return type of useCropTool: draft, failure, actions, pane, blocker and changeDraft. An edited photo's draft is thrown away with the view, whose key changes.

```typescript
// src/page/hooks/photo/photo-actions.ts
interface PhotoScreens {
  onCrop: () => void // new
}
class PhotoActions {
  /** False for a video. */
  readonly canCrop: boolean // new
  crop(): void {} // new, on the key c as "Crop"
}
```

PhotoActions is built in usePhotoView, which passes the screens on. isTyping in useShortcuts becomes `target.closest('input:not([type="range"]), textarea, select') !== null`.

## Views

```typescript
// src/page/views/photo/photo-screen.tsx, given what AlbumScreen gives PhotoView now
export function PhotoScreen(props: Omit<PhotoViewPorts, 'onCrop'> & { onPhotoMenu?: MouseEventHandler }) {}
// src/page/views/crop/crop-view.tsx
export function CropView(props: CropToolPorts) {}
// src/page/views/crop/crop-stage.tsx, the only file that imports react-easy-crop
export function CropStage(props: { photo: Photo; draft: CropDraft; start: CropStart; onChange: (changeDraftFn: (draft: CropDraft) => CropDraft) => void }) {}
// src/page/views/crop/crop-toolbar.tsx
export function CropToolbar(props: { tool: CropTool; isLivePhoto: boolean }) {}
// src/page/views/crop/shape-buttons.tsx
export function ShapeButtons(props: { draft: CropDraft; isDisabled: boolean; onChoose: (changeDraftFn: (draft: CropDraft) => CropDraft) => void }) {}
// src/page/views/crop/tilt-slider.tsx
export function TiltSlider(props: { tilt: number; isDisabled: boolean; onTilt: (tilt: number) => void }) {}
```

- PhotoScreen passes onPhotoMenu to PhotoView alone, so the crop tool has no album menu.
- ShownView, in album-screen.tsx, renders PhotoScreen in place of PhotoView, with the key `${photo.id} ${photo.pictureVersion}`.
- PhotoToolbar passes the button "Crop (C)" to CommitSection as its children, when PhotoActions.canCrop is true.
- ControlSection's kind gains "Frame" and "Tilt". TiltSlider's input is labelled "Tilt", and shows the value beside it, as in "2.3°".
- styles.css gains the classes crop, crop-stage and tilting. The crop view fills the window as compare does.
