---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: Shared, and Rules

## Shared: Tagging

src/shared/immich/models/tag-change.ts, what Immich answered for each photo:

```typescript
export interface PhotoRefusal {
  readonly photoId: string
  /** Immich's own word, such as no_permission. */
  readonly reason: string
}

/** A photo already as asked is in neither list. */
export class TagChange {
  constructor(
    readonly changedIds: readonly string[],
    readonly refusals: readonly PhotoRefusal[],
  ) {}

  static buildEmpty(): TagChange
  /** Each photo once in each list. */
  static merge(changes: readonly TagChange[]): TagChange
}
```

src/shared/immich/photo-tagger.ts, the calls that change tags:

```typescript
export class PhotoTagger {
  constructor(private readonly sender: ImmichRequestSender) {}

  /** The ID of the tag with that full name, which is made when there is none. */
  async createTag(tagName: string): Promise<string>
  async tagPhotos(tagId: string, photoIds: readonly string[]): Promise<TagChange>
  async untagPhotos(tagId: string, photoIds: readonly string[]): Promise<TagChange>
}
```

TagRepository (Shared) keeps its constructor, and builds a PhotoTagger (Shared, new) from its sender. TagRepository.tag and TagRepository.untag call it, and still throw the same ImmichError (Shared) for the first refusal. TagRepository.changeTaggedPhotos goes.

src/shared/immich/index.ts also exports PhotoTagger and TagChange.

## Shared: The Grid

```typescript
// src/shared/photo-grid/menu/photo-menu-target.ts
export class PhotoMenuTarget {
  constructor(
    readonly photoIds: readonly string[],
    readonly x: number,
    readonly y: number,
    /** The one under the pointer. */
    readonly clickedId: string, // new
  ) {}
}
```

Where it is built:

- PhotoMenuTarget.build passes its photoId. Its own signature stays.
- src/culling/page/views/grid/album-menu/tests/album-menu.test.tsx:26 and ticked-albums.test.tsx:23 pass the first of their photos.

GridScreen (Shared), in src/shared/photo-grid/drawing/grid-screen.ts, reads --covered-height off the list: how much of the window's top a bar covers. GridScreen.isWhollyShown and GridScreen.getScrollTo leave that much free. Without it, the focus could stop under the toolbar of Ungrouped. Culling sets none, so its grid is unchanged.

src/shared/photo-grid/index.ts also exports useModal and usePhotoSelection (Shared), which exist.

## Rules

src/posting/rules/title-slug.ts:

```typescript
export class TitleSlug {
  /** Such as night-market. Empty when the title has no letter or number. */
  static build(title: string): string
}
```

```typescript
// src/posting/rules/tag-pattern.ts
export class TagPattern {
  /** Such as 2026-12/lisbon-trams. */
  readonly exampleSlug: string // new

  /** Such as 2026-12/night-market. Empty when the title leaves nothing. The month is the browser's. */
  buildSlug(title: string, takenAt: Date): string // new
  /** The full name, such as cullgull/2026-12/night-market. */
  buildTagName(slug: string): string // new
  /** Whether a full name is a group's own tag, and not one below it. */
  fits(tagName: string): boolean // new
}
```

TitleSlug (Posting, new) is not exported from src/posting/rules/index.ts, since only TagPattern (Posting) uses it.
