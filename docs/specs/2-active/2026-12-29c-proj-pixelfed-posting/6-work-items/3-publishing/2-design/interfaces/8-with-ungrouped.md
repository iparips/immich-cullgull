---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: Closed Groups and "Show Published"

A stub holds only what changes.

## Server

```typescript
// src/posting/deliveries/published-uploads.ts, new
/** Which photos went out, and with which post. */
export class PublishedUploads {
  constructor(deliveries: readonly Delivery[]) {}
  isPublished(postId: number): boolean {}
  /** Whether the post that was published held the photo. */
  isHeldBy(postId: number, assetId: string): boolean {}
  /** ISO time of each photo's newest post, by its ID. */
  buildLastTimes(): ReadonlyMap<string, string> {}
}

// src/posting/wire/models/published-photo.ts, new
export interface PublishedPhoto { photo: Photo; publishedAt: string }

// src/posting/groups/loose-photo-reader.ts
export class LoosePhotoReader {
  constructor(posts: PostRepository, albumPhotos: AlbumPhotoRepository, deliveries: DeliveryRepository) {} // deliveries is new
  /** Oldest first. In no unpublished group, and never published. */
  listPhotos(): Photo[] {}
  /** Oldest first. In no unpublished group, and published before. */
  listPublished(): PublishedPhoto[] {} // new
}

// src/posting/groups/post-repository.ts
export class PostRepository {
  /** Also finds a post with nothing in the album. */
  findPostByTag(tagName: string): Post | null {} // new
}

// src/posting/groups/grouping-checker.ts
export class GroupingChecker {
  constructor( // deliveries is new
    posts: PostRepository, loosePhotos: LoosePhotoReader, pattern: TagPattern, deliveries: DeliveryRepository,
  ) {}
  /** Throws PostingRefusal for a post never made, or closed. */
  checkUndo(postId: number): Post {} // new, and was in GroupChanger.undoGrouping
}

// src/posting/groups/group-regrouper.ts, new
/** Puts a group's tag on photos, and takes the tags of published groups off. */
export class GroupRegrouper {
  constructor(tagger: GroupTagger, posts: PostRepository, deliveries: DeliveryRepository) {}
  /** What changed is the new tag's alone, for "Undo" to send back. What Immich refused is of both. */
  regroup(tagName: string, assetIds: readonly string[]): Promise<TagChange> {}
}

// src/posting/groups/group-changer.ts
export interface TagSteps { tagger: GroupTagger; regrouper: GroupRegrouper }
export class GroupChanger {
  constructor(checker: GroupingChecker, posts: PostRepository, steps: TagSteps, importer: AlbumImporter) {} // steps was tagger
}
```

- GroupingChecker.checkNewGroup and GroupingChecker.checkAdding (Posting) take a photo that LoosePhotoReader.listPhotos or LoosePhotoReader.listPublished gives.
- GroupRegrouper.regroup (Posting, new) finds the old tags by what the last read saved. It then calls GroupTagger.tag (Posting), and GroupTagger.untagWithTagsBelow for each old tag, without the photos the first call refused.
- GroupingChecker.checkAdding, GroupingChecker.checkTakingOut and GroupingChecker.checkUndo refuse a closed group before they look at its photos.
- PostsView (Posting) gains publishedPhotos: readonly PublishedPhoto[], empty without limits.
- PublishedUploads is made afresh for each call from DeliveryRepository.listDeliveries (Posting, new).

| Construction site                                                                                                      | What it gains                                          |
|------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------|
| src/posting/wiring/post-services-factory.ts:62 and 73-89                                                               | The DeliveryRepository for three classes, and TagSteps |
| src/posting/groups/tests/loose-photo-reader.test.ts:14, grouping-checker.test.ts:27-28 and group-changer.test.ts:39-42 | A DeliveryRepository on the same database              |
| src/posting/posts-view/tests/posts-view-reader.test.ts:52                                                              | The same, and publishedPhotos in the views it compares |
| aPostsView in a-posts-view.ts                                                                                          | publishedPhotos: []                                    |

## Page

```typescript
// src/posting/page/hooks/ungrouped/use-shown-photos.ts, new
export interface ShownPhotos {
  /** The loose ones, and the published ones among them while shown. Oldest first. */
  photos: readonly Photo[]
  /** When each published photo last went out, by its ID. Empty while they are not shown. */
  publishedTimes: ReadonlyMap<string, string>
  isPublishedShown: boolean
  showPublished: (isShown: boolean) => void
}
/** Memoised on the two lists, so that typing redraws no cell. */
export function useShownPhotos(view: PostsView): ShownPhotos {}

// src/posting/page/hooks/grouping/group-name-hint.ts
export class GroupNameHint {
  /** published is the post in the History that has the tag. */
  describe(name: GroupNameState, group: GroupView | undefined, published: PublishedPostView | undefined): string | null {} // published is new
}
```

| File in src/posting/page/views/ungrouped-pages | What changes                                                                                      |
|------------------------------------------------|---------------------------------------------------------------------------------------------------|
| ungrouped-page.tsx                             | Gains times. Gives useUngroupedGrid the shown photos, and the menu the groups that are not locked |
| ungrouped-toolbar.tsx                          | Gains shown: ShownPhotos, for the tick                                                            |
| loose-photos.tsx                               | Gains shown and times. The room under each picture grows by two lines while published photos show |
| loose-photo-cell.tsx                           | Gains publishedDay: string or null, as the child of PhotoCell (Shared)                            |
| group-dialog.tsx                               | Gains history. "Group" is disabled for a tag of a locked group or of a published post             |

CurrentPage (Posting) passes UngroupedPage its times. useUngroupedGrid (Posting) does not change.
