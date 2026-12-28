---
created: 2026-12-28
updated: 2026-12-28
---

# Card Interfaces

## The Card

```typescript
// src/page/hooks/grid/card/card-lines.ts
export class CardLines { // new
  /** In pixels. The view sets it as the line height, so that both agree. */
  static readonly LINE_HEIGHT = 17
  /** "Also in: - " and the name. */
  static buildFirstLine(name: string): string {}
  /** The lines for two or more names, already in order. */
  static build(names: readonly string[], lineCount: number, isShortFn: (name: string) => boolean): string[] {}
}
```

```typescript
// src/page/hooks/grid/card/text-measurer.ts
export class TextMeasurer { // new
  /** In pixels. Infinity where there is no canvas, so that nothing seems to fit. */
  static measure(text: string, font: string): number {}
}
```

```typescript
// src/page/hooks/grid/card/use-card-room.ts
export interface CardRoom { // new
  /** At least one. */
  lineCount: number
  width: number
  font: string
}
export function useCardRoom(): { roomRef: RefObject<HTMLDivElement | null>; room: CardRoom } {} // new
```

```tsx
// src/page/views/grid/card-albums.tsx
/** A photo's other albums, one on each line of its card. Null while they are being read. Always draws the box with roomRef, whatever is in it. */
export function CardAlbums(props: { albums: readonly NamedAlbum[] | null }) {} // new
```

## The Readers Of Other Albums

AlbumCell, PhotoTile and OtherAlbums each rename their prop, otherNames or names, to otherAlbums or albums, of type readonly NamedAlbum[] | null. OtherAlbums joins the names itself, in the order given, so its line reads as today. AlbumCell draws CardAlbums (new) in its place. PhotoCells, CompareView, PhotoView and SentScreenshot read session.otherAlbums.

```typescript
// src/page/hooks/albums/album-sorter.ts
export class AlbumSorter {
  static sortByName<T extends NamedAlbum>(albums: readonly T[]): T[] {} // new, Z to A
}
```

AlbumSorter.sort needs an age and a size, which a NamedAlbum lacks. Its name comparison narrows to NamedAlbum, and both methods use it.
