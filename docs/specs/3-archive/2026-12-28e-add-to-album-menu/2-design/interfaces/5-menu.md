---
created: 2026-12-28
updated: 2026-12-28
---

# Menu Interfaces

## Hooks

```typescript
// src/page/hooks/use-photo-list.ts
/** The photo whose cell holds the element. Null when it is in none. */
export function findPhotoId(element: Element): string | null {} // new, taken out of readClick
```

```typescript
// src/page/hooks/albums/album-sorter.ts
export class AlbumSorter {
  static sort<T extends AlbumSummary>(albums: readonly T[], order: AlbumOrder): T[] {} // now generic, so that updatedAt is kept
}
```

The rest are in a new folder, src/page/hooks/grid/album-menu.

```typescript
// album-menu-target.ts
/** The photos a right-click acts on, and where it was. */
export class AlbumMenuTarget { // new
  constructor(readonly photoIds: readonly string[], readonly x: number, readonly y: number) {}
  static build(photoId: string, selectedIds: ReadonlySet<string>, pointer: { x: number; y: number }): AlbumMenuTarget {}
}

// use-album-menu.ts
export function useAlbumMenu(selectedIds: ReadonlySet<string>): { // new
  /** Null while the menu is closed. */
  target: AlbumMenuTarget | null
  handleContextMenu: (event: MouseEvent) => void // React's MouseEvent
  close: () => void
} {}

// album-menu-list.ts
/** The menu's albums: one set apart at the top, and the others Z to A. */
export class AlbumMenuList { // new
  constructor(readonly top: AddableAlbum | null, readonly others: readonly AddableAlbum[]) {}
  static build(addable: AddableAlbums, openAlbumId: string): AlbumMenuList {}
  filterByName(nameText: string): AlbumMenuList {}
  isEmpty(): boolean {}
}

// use-album-menu-list.ts
export function useAlbumMenuList(api: PageApi, openAlbumId: string): { // new
  /** Narrowed by nameText. Null while being read, or when it cannot be. */
  list: AlbumMenuList | null
  failure: string | null
  nameText: string
  setNameText: (nameText: string) => void
} {}

// use-modal.ts
/** Opens the dialog, and keeps every key from the page behind it. */
export function useModal(): RefObject<HTMLDialogElement | null> {} // new
```

useModal does both in a layout effect, so that no key falls between.

## Views

The first three are in a new folder, src/page/views/grid/album-menu.

```typescript
// album-menu.tsx
interface AlbumMenuProps { // new
  api: PageApi
  session: CullSession
  openAlbumId: string
  target: AlbumMenuTarget
  onClose: () => void
}

// album-menu-choices.tsx
interface AlbumMenuChoicesProps { // new
  menuList: ReturnType<typeof useAlbumMenuList>
  onChoose: (album: AddableAlbum) => void
  onNewAlbum: () => void
}

// new-album-form.tsx
interface NewAlbumFormProps { // new
  initialName: string
  /** Given a trimmed name that is not blank. */
  onCreate: (name: string) => void
}

// src/page/views/grid/album-grid.tsx
interface AlbumGridProps extends AlbumGridPorts {
  api: PageApi // new
  openAlbumId: string // new, TIMELINE_ID for the timeline
}

// src/page/views/grid/photo-cells.tsx
interface PhotoCellsProps extends Pick<ComponentProps<'ul'>, 'onClick' | 'onDoubleClick' | 'onContextMenu'> {} // gains onContextMenu
```

- AlbumMenu calls useAlbumMenuList and holds whether the form shows, so the text searched for reaches the form.
- AlbumGrid calls useAlbumMenu with its selected IDs, and draws AlbumMenu while there is a target. useAlbumGrid does not change.

## Who Constructs What

- AlbumGrid: AlbumScreen in src/page/views/album-view.tsx, from its own api and albumId. Every test that renders one spreads albumGridProps, in src/testUtils/album-grid-props.ts, which gains aPageApi().api and "album-1".
- PhotoCells: AlbumGrid alone.
- CullSession: CullSessionFactory, and aCullSession in src/testUtils, which mocks both new methods. aPageApi in the same folder gains spies for the three new requests.
- anAddableAlbum (new), in src/testUtils/an-addable-album.ts, builds an AddableAlbum from the fields given.
