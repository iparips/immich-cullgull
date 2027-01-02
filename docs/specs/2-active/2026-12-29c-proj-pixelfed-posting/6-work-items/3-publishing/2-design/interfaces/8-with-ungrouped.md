---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: With Ungrouped

A stub holds only what changes in a class of Ungrouped's or of this work item's. "was" gives the signature in [Ungrouped's design](../../../5-ungrouped/2-design/interfaces/1-index.md). Its code wins where the two differ.

## Server

```typescript
// src/posting/deliveries/published-uploads.ts, new
/** Which photos went out, and with which post. */
export class PublishedUploads {
  constructor(deliveries: readonly Delivery[]) {}
  isPublished(postId: number): boolean {}
  /** Whether the post that was published held the photo. */
  isHeldBy(postId: number, assetId: string): boolean {}
  /** ISO time of the newest post that held it. Null when none did. */
  findLastTime(assetId: string): string | null {}
}

// src/posting/wire/models/published-photo.ts, new
export interface PublishedPhoto { photo: Photo; publishedAt: string }

// src/posting/groups/loose-photo-reader.ts
export class LoosePhotoReader {
  constructor(posts: PostRepository, albumPhotos: AlbumPhotoRepository, deliveries: DeliveryRepository) {} // deliveries is new
  /** Oldest first. In no open group, and never published. */
  listPhotos(): Photo[] {}
  /** Oldest first. In no open group, and published before. */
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

// src/posting/groups/old-tag-finder.ts, new
export interface OldTag { tagName: string; assetIds: readonly string[] } // models/old-tag.ts
/** The tags of published groups that come off when a photo joins another. */
export class OldTagFinder {
  constructor(posts: PostRepository, deliveries: DeliveryRepository) {}
  /** Only for photos that the published post did not hold. */
  findTags(assetIds: readonly string[]): OldTag[] {}
}

// src/posting/groups/group-regrouper.ts, new
/** Puts a group's tag on photos, and takes the tags of published groups off. */
export class GroupRegrouper {
  constructor(tagger: GroupTagger, oldTags: OldTagFinder) {}
  /** What changed is the new tag's alone, for "Undo" to send back. */
  regroup(tagName: string, assetIds: readonly string[]): Promise<TagChange> {}
}

// src/posting/groups/group-changer.ts
export interface TagSteps { tagger: GroupTagger; regrouper: GroupRegrouper }
export class GroupChanger {
  constructor(checker: GroupingChecker, posts: PostRepository, steps: TagSteps, importer: AlbumImporter) {} // steps was tagger
}
```

- GroupingChecker.checkNewGroup and GroupingChecker.checkAdding (Posting) take a photo that LoosePhotoReader.listPhotos or LoosePhotoReader.listPublished gives.
- GroupRegrouper.regroup (Posting, new) calls GroupTagger.tag (Posting), then GroupTagger.untagWithTagsBelow for each OldTag, without the photos the first call refused. OldTagFinder.findTags (Posting, new) runs before either, on what the last read saved.
- PostsView (Posting) gains publishedPhotos: readonly PublishedPhoto[]. PublishedPostView (Posting, new) gains title: string | null.
- PostsViewReader (Posting) takes ViewStores (Posting, new) and the LoosePhotoReader. Both designs change its constructor.
- src/posting/deliveries imports nothing of src/posting/groups, which now imports it.

| Construction site                                            | What it gains                                          |
|--------------------------------------------------------------|--------------------------------------------------------|
| PostServicesFactory.build and its private methods            | The DeliveryRepository for three classes, and TagSteps |
| The tests of LoosePhotoReader, GroupingChecker, GroupChanger | A DeliveryRepository on the same database              |
| posts-view-reader.test.ts                                    | The same, and publishedPhotos in the views it compares |
| aPostsView in a-posts-view.ts                                | publishedPhotos: []                                    |

## Page

| File in src/posting/page                         | What changes                                                                                    |
|--------------------------------------------------|-------------------------------------------------------------------------------------------------|
| ungrouped-listing.ts, new                        | UngroupedListing.merge(loose, published): readonly Photo[], by takenAt                          |
| hooks/use-ungrouped-grid.ts                      | useUngroupedGrid(view, grouping), was (photos, grouping). Gains isPublishedShown and its setter |
| hooks/use-group-photos.ts                        | useGroupPhotos gains isLocked, which selects nothing                                            |
| views/ungrouped-pages/ungrouped-toolbar.tsx      | Gains isPublishedShown and onShowPublished                                                      |
| views/ungrouped-pages/loose-photo-cell.tsx       | Gains publishedAt: string or null, and times                                                    |
| views/ungrouped-pages/group-dialog.tsx           | Gains history, for the slugs that are taken                                                     |
| views/ungrouped-pages/grouping-menu.tsx          | No change: UngroupedPage passes it the open groups that can change                              |
| views/group-pages/group-editor.tsx               | Passes isLocked on, and holds PublishRow (Posting, new), which GroupPage held                   |
| views/sending/publish-dialog.tsx, views/history/ | Name a group with GroupContents.getTitle                                                        |

- GroupContents.getTitle (Posting) takes anything with a title and a name, so that it serves GroupView and PublishedPostView.
- UngroupedListing.merge is memoised on the two lists, so that typing redraws no cell.
- useReordering (Posting) is called by useGroupPhotos, in GroupEditor. So GroupPage no longer calls it with no photos.
