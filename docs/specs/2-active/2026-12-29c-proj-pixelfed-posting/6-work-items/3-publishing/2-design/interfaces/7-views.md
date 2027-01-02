---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: Views

## Wire

src/posting/wire/models/posts-view.ts:

```typescript
export interface DeliveryView { // delivery-view.ts, new
  state: 'publishing' | 'failed' | 'unknown'
  /** Why it failed, or why the last look was not sure. */
  reason: string | null
  /** An ISO time. */
  checkAfter: string | null
  /** While publishing. */
  progress: { sentPhotos: number; totalPhotos: number; isCreating: boolean } | null
}
export interface GroupDelivery { postId: number; delivery: DeliveryView } // group-delivery.ts, new
export interface EarlierPostView { publishedAt: string; link: string } // earlier-post-view.ts, new
export interface GroupPhotoView {
  /** Newest first. */
  earlierPosts: readonly EarlierPostView[] // new
}
export interface GroupView {
  /** Null when it was never sent. */
  delivery: DeliveryView | null // new
}
export interface PublishedPostView { // published-post-view.ts, new
  postId: number
  name: string
  tagName: string
  /** Null when it shows its name instead. */
  title: string | null
  /** As sent, like the alt texts. */
  caption: string
  /** One for each photo, in order. */
  altTexts: readonly string[]
  username: string
  /** Such as pixelfed.example. */
  server: string
  link: string
  publishedAt: string
  /** Photos with its tag that no post has sent, and that are in no other group. */
  unpostedCount: number
}
export interface PostsView {
  /** Newest first. */
  history: readonly PublishedPostView[] // new
}
export interface PublishRequest { // publish-request.ts, new
  username: string
  server: string
  caption: string
  photos: readonly { assetId: string; altText: string; preparedKey: string }[]
}
```

## Posts View

In src/posting/posts-view/:

```typescript
export interface UnpublishedPost { post: Post; delivery: Delivery | null } // models/unpublished-post.ts
export interface PublishedPost { // models/published-post.ts
  post: Post
  /** The one that made it. */
  attempt: Attempt
  link: string
  publishedAt: string
  unpostedCount: number
}
export class PostSorter { // post-sorter.ts
  /** posts holds those in the album, and each other one that has a delivery. */
  constructor(posts: readonly Post[], deliveries: readonly Delivery[], pattern: TagPattern) {}
  /** By tag name. Without the tags of published posts in their photos' other tags. */
  listUnpublished(): UnpublishedPost[] {}
  /** Newest first. */
  listPublished(): PublishedPost[] {}
}
export class GroupViewBuilder { // group-view-builder.ts
  constructor(pattern: TagPattern, maxBytes: number, published: readonly PublishedPost[]) {}
  build(unpublished: UnpublishedPost): GroupView {}
}
export class DeliveryViewBuilder { // delivery-view-builder.ts, static
  /** Null for a post never sent. */
  static build(delivery: Delivery | null): DeliveryView | null {}
}
export class HistoryBuilder { // history-builder.ts
  constructor(pattern: TagPattern) {}
  build(published: PublishedPost): PublishedPostView {}
}
export interface ViewStores extends GroupStores { deliveries: DeliveryRepository } // posts-view-reader.ts
export class PostsViewReader {
  constructor( // stores was GroupStores
    accounts: AccountRepository, stores: ViewStores, pattern: TagPattern, loosePhotos: LoosePhotoReader,
  ) {}
}
```

- PostsViewReader.findPhoto and PostsViewReader.listKeys (Posting) keep their signatures. They go by the groups alone, so no longer by published posts.
- PostsViewReader (Posting) reads the posts with PostRepository.listPosts (Posting). It adds each post that has a delivery and is not among them, with PostRepository.findPost (Posting).
- PostSorter leaves out a post that failed, or was never sent, when the album holds nothing of it.
- PostsViewReader.buildGroup (Posting) moves to GroupViewBuilder as it is, and gains the two new fields. PostsViewReader would otherwise pass 120 lines.
- The history is empty until an account has been connected, as the groups are.
