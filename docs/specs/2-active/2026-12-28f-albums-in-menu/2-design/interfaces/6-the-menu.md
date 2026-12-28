---
created: 2026-12-28
updated: 2026-12-28
---

# Menu Interfaces

```typescript
// src/page/hooks/grid/album-menu/album-ticks.ts
export interface AlbumTick { // new
  album: NamedAlbum
  /** The name, and how many of the photos it holds when not all. */
  label: string
  isTicked: boolean
  /** A press is ignored meanwhile. */
  isWaiting: boolean
  heldIds: readonly string[]
  /** Those this menu took out that are not back in it. */
  takenOutIds: readonly string[]
}

/** By album ID, every album unticked in this menu, with the photos that came out of it. */
export type TakenOut = ReadonlyMap<string, { album: NamedAlbum; photoIds: readonly string[] }> // new

export class AlbumTicks { // new
  static build(session: CullSession, openAlbum: NamedAlbum, photoIds: readonly string[], takenOut: TakenOut): AlbumTicks {}
  private constructor(session: CullSession, openAlbum: NamedAlbum, photoIds: readonly string[], takenOut: TakenOut) {}
  readonly rows: readonly AlbumTick[]
  /** The open album, and those holding all the photos, counting the ones taken out here. */
  readonly fullIds: ReadonlySet<string>
}
```

```typescript
// src/page/hooks/grid/album-menu/use-album-ticks.ts
/** hasChanged is true once this menu has ticked or unticked something. */
export function useAlbumTicks(session: CullSession, openAlbum: NamedAlbum, photoIds: readonly string[]): { ticks: AlbumTicks; toggle: (row: AlbumTick) => void; hasChanged: boolean } {} // new
```

The hook adds the album to TakenOut as soon as it is unticked, with no photos, and the photos once they are known. Otherwise the row would leave the list between the two, and take the focus with it.

```typescript
// src/page/hooks/grid/album-menu/album-menu-list.ts
export class AlbumMenuList {
  static build(addable: AddableAlbums, fullIds: ReadonlySet<string>): AlbumMenuList {} // was openAlbumId: string
}
```

```typescript
// src/page/hooks/grid/album-menu/use-album-menu-list.ts
export type AlbumAccess = 'reading' | 'locked' | 'free' // new
export function useAlbumMenuList(api: PageApi, fullIds: ReadonlySet<string>) {} // was openAlbumId, and also returns getAccess(albumId): AlbumAccess
```

```tsx
// src/page/views/grid/album-menu/ticked-albums.tsx
interface TickedAlbumsProps {
  session: CullSession
  ticks: AlbumTicks
  getAccessFn: (albumId: string) => AlbumAccess
  onToggle: (row: AlbumTick) => void
}
/** The albums the photos are in. Unticking one takes them out, and ticking it again puts them back. */
export function TickedAlbums(props: TickedAlbumsProps) {} // new
```

- AlbumMenu and AlbumGrid take openAlbum: NamedAlbum in place of openAlbumId. AlbumView passes { id, name }, and albumGridProps passes { id: 'album-1', name: 'Holiday' }.
- AlbumMenuChoices gains isChanging: (albumId: string) => boolean, and ignores a press on such an album.
- useModal focuses the dialog's first text field after opening it.
- UndoButton asks UndoBlocker (new) whether to wait.
