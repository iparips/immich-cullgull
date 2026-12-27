---
created: 2026-12-28
updated: 2026-12-28
---

# Long Grid Changed Files

## Types

```typescript
// src/page/views/grid/photo-cells.tsx
interface PhotoCellsProps extends Pick<ComponentProps<'ul'>, 'onClick' | 'onDoubleClick'> { // loses 'ref'
  listRef: RefObject<HTMLUListElement | null> // new, from grid.list.listRef
  photoIds: readonly string[] // new, from grid.photoIds
}

// src/page/hooks/grid/use-album-grid.ts
function useAlbumGrid(ports: AlbumGridPorts) {} // its result gains photoIds, which it has already

// src/testUtils/fake-layout.ts
/** Returns the function that takes the layout away. */
export function stubGridLayout(columnCount: number): () => void {} // new
```

- AlbumGrid is the only place that renders PhotoCells. It keeps the key, whose comment becomes "Made afresh in a new order or year, so that it scrolls to the focused photo."
- PhotoCells puts gridAutoRows, rowGap, --height-above and --height-below in the list's style. TypeScript needs `as CSSProperties` for the last two. Its comment on drawing the focused photo goes.
- AlbumCell loses useScrollIntoView and its ref. A focused cell drawn again on scrolling back would otherwise pull the page to it.
- AlbumCell gives its picture a ref whose cleanup removes src, so that a thumbnail scrolled past stops loading, per D2 in [the decisions](6-decisions.md).
- AlbumCell puts the file name in a span with a title, as PhotoTile does.
- OtherAlbums sets the names as its own title, without "Also in". PhotoTile drops the title from the div around it.

## The Stylesheet

Only the declarations that change. Step 1 brings the names and column-gap, and step 2 the rest.

```css
.grid {
  column-gap: 10px; /* was gap: PhotoCells sets the row gap */
  margin-top: 8px; /* was padding, so that the list's top is the first row's */
  padding: var(--height-above, 0px) 16px calc(32px + var(--height-below, 0px));
  overflow-anchor: none; /* GridScroller keeps the place instead */
}

.cell {
  /* scroll-margin goes */
}

.file-name,
.other-albums {
  margin: 4px 0 0;
  white-space: nowrap; /* was overflow-wrap: anywhere */
}

.file-name {
  display: flex;
  gap: 4px;
}

.file-name > span,
.other-albums {
  overflow: hidden;
  text-overflow: ellipsis;
}
```

## The README

Step 2 makes one sentence of the README's alpha note untrue, "For example, large albums and the timeline can be slow." The note becomes:

```markdown
> **Alpha:** this is an early version, and not all the kinks are ironed out yet.
```
