---
created: 2026-12-28
updated: 2026-12-28
---

# Hook Interfaces

## The Address

```typescript
// src/page/hooks/address/use-page-address.ts, new
interface PageNavigation {
  address: AlbumAddress | null
  notice: string | null // why another address was replaced by this one
  step: number // goes up on push and popstate, not on replace
  push(address: AlbumAddress | null): void // clears the notice, and tries again when the browser drops the step
  pushFrom(step: number, address: AlbumAddress): void // does nothing once another step shows
  replace(address: AlbumAddress | null, notice?: string): void // sets or clears the notice
}
interface AlbumNavigation extends PageNavigation {
  address: AlbumAddress
}
function usePageAddress(): PageNavigation {}
```

## What Follows It

```typescript
// src/page/hooks/address/use-missing-view.ts, new
/** Moves on from an address with nothing to show, before the browser paints. */
function useMissingView(view: AddressedView, navigation: AlbumNavigation, album: CullAlbum): void {}

// src/page/hooks/address/use-shown-group.ts, new
/** Keeps the group on screen selected, for when the grid shows again. */
function useShownGroup(session: CullSession, view: AddressedView): void {}

// src/page/hooks/address/use-last-view.ts, new
/** What last showed outside the grid, by the table in 8-leaving-a-view.md. */
function useLastView(view: AddressedView, step: number): LastView {}

// src/page/hooks/address/use-sent-screenshots.ts, new
/** The photos being read into weekly picks. Null once another view shows. */
function useSentScreenshots(kind: AddressedKind, album: CullAlbum): {
  screenshots: readonly Photo[] | null
  send(photoIds: readonly string[]): void // in the album's order
} {}

// src/page/hooks/use-grid-place.ts
export interface LastView {} // now exported, its fields unchanged
```

The comment on useLastView names what it returns, not the design file, since a contributor cannot be sent to a spec.

## The Album's Name

```typescript
// src/page/hooks/albums/chosen-album.ts, new
type ChosenAlbum = NamedAlbum // moved from album-picker.tsx
const TIMELINE: ChosenAlbum = { id: TIMELINE_ID, name: 'All photos in the timeline' } // moved from album-picker.tsx

// src/page/hooks/albums/use-album-name.ts, new
/** Null until it is known. Reads the list only without a known name, and leaves the album when it is gone from it. */
function useAlbumName(api: PageApi, navigation: AlbumNavigation, knownName: string | null): string | null {}
```

## useScreen, Rewritten

```typescript
// src/page/hooks/use-screen.ts
interface AlbumScreenState extends ReturnType<typeof useGridPlace> {
  view: AddressedView
  viewedId: string | null
  comparison: Comparison | null // a GroupComparison, a SelectionComparison, or null
  comparisonKey: string // the group's ID, or "selection-" and the step
  navigator: AlbumNavigator
  summarise(photoIds: readonly string[]): void // sends the photos, then shows the weekly picks
}
function useScreen(session: CullSession, navigation: AlbumNavigation): AlbumScreenState {}
```

- It calls the hooks above, bar usePageAddress and useAlbumName, and useGridPlace with what useLastView returns.
- SelectionComparison gets AlbumNavigator.changeCompared as its onChange, and AlbumNavigator.closeView as its onClose.
- GroupComparison gets AlbumNavigator.showGroup as its onOpenNext.
