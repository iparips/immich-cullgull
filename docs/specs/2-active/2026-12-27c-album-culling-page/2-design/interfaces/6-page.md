---
created: 2026-12-27
updated: 2026-12-27
---

# Page Interfaces

The React app, in src/page/. main.tsx renders App into index.html, and is the only file that constructs PageApi.

## Hooks

In src/page/hooks/, one per file:

```typescript
// use-cull-session.ts: one open album, its state and every change to it
interface CullSession {
  state: CullState
  otherAlbumNames: OtherAlbumNames | null // null while still being read
  hasUnsavedPicks: boolean
  isTrashOn: boolean
  fullSizePixelBudget: number
  message: string | null
  setPicked(photoId: string, isPicked: boolean): Promise<void>
  update(changeFn: (state: CullState) => CullState): void // grouping, hiding, ungrouping, selecting
  moveOn(): Promise<void>
  trashRestOfGroup(): Promise<void>
  trashSelection(photoIds: string[]): Promise<void>
}
function useCullSession(api: PageApi, albumId: string): CullSession | null {} // null while loading

// use-full-size-photos.ts: a FullSizeLoader for as long as the group is open
function useFullSizePhotos(api: PageApi, group: PhotoGroup, photos: readonly Photo[], budget: number): FullSizeLoader {}

// use-viewport.ts: wheel, drag and keys, written to the photos once per frame
interface ViewportControls {
  zoomBy(factor: number): void
  moveBy(x: number, y: number): void
  reset(): void
}
function useViewport(area: RefObject<HTMLElement | null>, photos: readonly Photo[], loader: FullSizeLoader): ViewportControls {}

// use-shortcuts.ts: ignores keys typed into a field, and keys held with Cmd or Ctrl
type Shortcuts = Record<string, () => void> // such as 'p' or 'Shift+D'
function useShortcuts(shortcuts: Shortcuts): void {}
```

## Components

In src/page/views/, one per file:

```typescript
function App(props: { api: PageApi }): ReactElement {}
function AlbumPicker(props: { api: PageApi; onChoose: (album: AlbumSummary) => void }): ReactElement {}
function AlbumView(props: { api: PageApi; album: AlbumSummary }): ReactElement {} // holds the session, shows one of the three below
function AlbumGrid(props: { session: CullSession; onCompare: () => void; onReview: () => void }): ReactElement {}
function CompareView(props: { api: PageApi; session: CullSession; onClose: () => void }): ReactElement {}
function ReviewView(props: { session: CullSession; onClose: () => void }): ReactElement {}
function PhotoTile(props: { photo: Photo; loader: FullSizeLoader; isPicked: boolean; isFocused: boolean }): ReactElement {}
function OtherAlbums(props: { names: string[] | null }): ReactElement {} // null reads "Checking other albums"
```

- The grid uses the browser's own lazy image loading, and skips drawing what is off screen with CSS content-visibility. An album of thousands of photos then needs no list library.
- A delete button is disabled while otherAlbumNames is null, hasUnsavedPicks is true, isTrashOn is false or there is no keeper. The reason shows beside it.
- The group's button reads "Delete the rest (8, 3 hidden)".
- A pick shows at once. If saving fails, it is undone and the message says so.
- CullSession.moveOn marks the group looked at. If saving that fails, the message says the group will be offered again.
- Closing the compare view, or going to the next group, counts as moving on. Closing the browser tab does not.

## Keyboard

| Key             | Grid                          | Side by side                  |
|-----------------|-------------------------------|-------------------------------|
| Arrows          | Move focus                    | Move focus                    |
| P               | Pick or unpick                | Pick or unpick                |
| Space           | Select for grouping           | -                             |
| G               | Group the selected photos     | -                             |
| A               | Group by time                 | -                             |
| Enter           | Compare the selected group    | -                             |
| R               | Review the unpicked photos    | -                             |
| H, Shift+H      | -                             | Hide, show all                |
| U               | -                             | Ungroup                       |
| +, -, 0         | -                             | Zoom in, zoom out, reset      |
| Shift+arrows    | -                             | Move the zoomed area          |
| Shift+D         | -                             | Delete the rest               |
| N               | -                             | Next group                    |
| Escape          | Clear the selection           | Back to the grid              |
