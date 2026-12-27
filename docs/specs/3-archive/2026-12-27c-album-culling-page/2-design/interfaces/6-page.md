---
created: 2026-12-27
updated: 2026-12-27
---

# Page Interfaces

The React app, in src/page/. main.tsx renders App into index.html, and is the only file that constructs PageApi.

## Hooks

In src/page/hooks/, one per file:

```typescript
// ../session/cull-session.ts: one open album, its state and every change to it
interface CullSession {
  state: CullState
  otherAlbumNames: OtherAlbumNames | null // null while still being read
  hasUnsavedPicks: boolean
  isTrashOn: boolean
  isTrashing: boolean // while true, every change is ignored
  fullSizePixelBudget: number
  message: string | null
  setPicked(photoId: string, isPicked: boolean): Promise<void>
  update(changeFn: (state: CullState) => CullState): void // grouping, hiding, ungrouping, selecting
  moveOn(): Promise<void>
  trashRestOfGroup(): Promise<void>
  trashSelection(photoIds: string[]): Promise<void>
}
// use-cull-session.ts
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

### Behind The Session

useCullSession opens the session through these classes in src/page/session/, one per file:

- CullSessionFactory wires the others, and passes on a new CullSession after every change.
- CullSessionRepository holds the session's contents. The others change them only through it.
- SessionOpener reads the album, then the other album names.
- PickSaver saves picks one at a time, so picking then unpicking a photo reaches Immich in that order.
- GroupMover moves on from a group. SessionTrasher trashes, and TrashReport words what happened.

An album that cannot be read gives a session with no photos and a message saying why.

### Behind The Grid

- useAlbumGrid turns keys and clicks into GridActions. AlbumGrid handles clicks for every AlbumCell, so an album of thousands redraws only the cells that changed.
- usePhotoList holds which photo the keyboard acts on, in both views, and moves it with arrows and clicks.
- useShortcuts ignores a held key's repeats, except for arrows and zoom, so holding Shift+D cannot delete twice.

### Behind The Side-By-Side View

- useCompareView turns keys and clicks into CompareActions. CompareView is given a key per group, so each group has its own FullSizeLoader, zoom and focus.
- Component files sit in grid, side-by-side and review folders under views, and the hooks behind each in folders of the same names. App, AlbumPicker, AlbumView and OtherAlbums stay at the root.
- useViewport drives three classes in src/page/viewport/. ViewportGestures reads the wheel, drags and size changes. ViewportController holds the Viewport and paints at most once a frame. TileLayout measures the tiles, and TileLayers places one photo's layers.
- DeleteBlocker, in src/page/session/, gives the reason a delete button is disabled, in both views.

## Components

In src/page/views/, one per file:

```typescript
function App(props: { api: PageApi }): ReactElement {}
function AlbumPicker(props: { api: PageApi; onChoose: (album: AlbumSummary) => void }): ReactElement {}
function AlbumView(props: { api: PageApi; album: AlbumSummary }): ReactElement {} // holds the session, shows one of the three below
function AlbumGrid(props: { session: CullSession; onCompare: () => void; onReview: () => void }): ReactElement {}
function CompareView(props: { api: PageApi; session: CullSession; group: PhotoGroup; onClose: () => void }): ReactElement {}
function ReviewView(props: { session: CullSession; onClose: () => void }): ReactElement {}
function PhotoTile(props: { photo: Photo; loader: FullSizeLoader; otherNames: string[] | null; isPicked: boolean; isFocused: boolean }): ReactElement {}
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
