---
created: 2026-12-29
updated: 2026-12-31
---

# Interfaces: Wire, Server and Page

## Wire

src/posting/wire/models/posts-view.ts:

```typescript
export interface DeliveryView {
  state: 'publishing' | 'failed' | 'unknown'
  /** Why it failed, or why the last look was not sure. */
  reason: string | null
  /** An ISO time, which the page shows in the browser's own zone. The container's clock runs on UTC. */
  checkAfter: string | null
  /** While publishing. */
  progress: { sentPhotos: number; totalPhotos: number; isCreating: boolean } | null
}
export interface PublishedPostView {
  postId: number
  name: string
  caption: string
  photoCount: number
  username: string
  link: string
  publishedAt: string
  /** Photos tagged since, which are not posted. */
  latePhotoCount: number
  /** From an attempt that failed first. */
  lastFailure: string | null
}
export interface GroupView {
  /** Null when it was never sent. */
  delivery: DeliveryView | null // new
}
export interface PostsView {
  /** Newest first. */
  history: readonly PublishedPostView[] // new
}
export interface PublishRequest { // publish-request.ts
  caption: string
  photos: readonly { assetId: string; altText: string; preparedKey: string }[]
}
```

The caption, username and photo count of a published post are those of the attempt that made it.

## Server

PostsViewReader (Posting) is in src/posting/posts-view/, and the rest in src/posting/server/.

```typescript
export class PostsViewReader {
  constructor(
    accounts: AccountRepository,
    choices: AlbumChoiceRepository,
    posts: PostRepository,
    deliveries: DeliveryRepository, // new
  ) {}
}
export interface PostServices {
  deliveries: DeliveryRepository // new
  publisher: PostPublisher // new
  checker: UnknownPostChecker // new
}
export class PublishRoutes { constructor(services: PostServices) {} readonly routes: readonly PostingRoute[] } // routes/publish-routes.ts, new
/** What src/main.ts gets, in place of the server alone. */
export interface PostingSide { // wiring/posting-server-factory.ts
  server: PostingServer
  checker: UnknownPostChecker
}
export class PostingServerFactory {
  static build(parts: PostingParts): PostingSide {} // was PostingServer
}
```

| Construction site                                     | What it gains                                                    |
|-------------------------------------------------------|------------------------------------------------------------------|
| PostingServerFactory.build                            | The new members of PostsViewReader, PostServices and GroupStores |
| posting-server-factory.test.ts and src/main.ts        | Read server from the answer                                      |
| posts-view-reader.test.ts and group-refresher.test.ts | A DeliveryRepository on openTestDatabase                         |
| post-routes.test.ts and photo-routes.test.ts          | The three new members of PostServices                            |
| aGroupView in a-group-view.ts                         | delivery: null, unless a test gives one                          |
| Page tests that build a PostsView                     | history: []                                                      |

| Route                        | Body           | Answer                                        |
|------------------------------|----------------|-----------------------------------------------|
| POST /api/posts/{id}/publish | PublishRequest | 202 with PostsView, once the attempt is saved |
| POST /api/posts/{id}/check   | None           | PostsView, after UnknownPostChecker.check     |

The two routes that save text answer 409 for a post in DeliveryRepository.listLockedPostIds (Posting, new): "This post can no longer be changed here."

src/main.ts calls UnknownPostChecker.recover (Posting, new) straight after Bun.serve returns, before any request can be handled. A second copy of Cullgull started by mistake then fails to open the port, and never touches the first one's posts.

## Page

```typescript
export class PostsApi {
  publish(postId: number, request: PublishRequest): Promise<PostsView> {} // new
  checkAgain(postId: number): Promise<PostsView> {} // new
}
```

Under src/posting/page/:

- hooks/use-publishing.ts: usePublishing(api, view, onView) holds the open dialog, sends the confirmed post, and reads the view each second while a group is publishing.
- views/publish-bar.tsx: PublishBar shows the button, the progress, the error, and "Check again".
- views/publish-dialog.tsx: PublishDialog, a dialog element that opens with "Cancel" focused.
- views/history.tsx: History lists the published posts, newest first, under the groups.
- views/group-view.tsx: GroupPanel makes the boxes read-only while a post is publishing or unknown.
