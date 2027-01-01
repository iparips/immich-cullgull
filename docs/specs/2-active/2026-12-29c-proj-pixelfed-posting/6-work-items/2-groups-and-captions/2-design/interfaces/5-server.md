---
created: 2026-12-29
updated: 2027-01-01
---

# Interfaces: Wire, Server and Wiring

## Wire

src/posting/wire/models/posts-view.ts

```typescript
export interface GroupPhotoView {
  assetId: string
  fileName: string
  /** Full names, as in FoundPhoto. */
  otherTags: readonly string[]
  altText: string
  preparedKey: string
}
export interface GroupView {
  postId: number
  /** Such as 2026-12/lisbon-trams. */
  name: string
  /** Such as cullgull/2026-12/lisbon-trams. */
  tagName: string
  caption: string
  /** In the order they go. */
  photos: readonly GroupPhotoView[]
  videoCount: number
}
export interface PostsView {
  album: NamedAlbum | null
  /** An ISO time. */
  readAt: string | null
  /** Null until an account has been connected. */
  limits: ServerLimits | null
  groups: readonly GroupView[]
  strayTags: readonly { tagName: string; photoCount: number }[]
  /** What the page tells the user to tag photos like. */
  tagPattern: { shape: string; example: string }
  /** Set by a refresh that could not read the server's limits. */
  limitsWarning: string | null
}
```

## Server

PostsViewReader (Posting, new) has a package of its own, src/posting/posts-view/, since publishing will read it too. The rest is in src/posting/server/.

```typescript
export class PostsViewReader { // posts-view-reader.ts
  constructor(accounts: AccountRepository, stores: GroupStores, pattern: TagPattern) {}
  /** No groups without limits. With areLimitsOld, limitsWarning names the account's host. */
  read(areLimitsOld = false): PostsView {}
  /** Null when no photo in view has that key. */
  findPhoto(preparedKey: string): PhotoInView | null {}
  /** The keys of every photo in view. */
  listKeys(): Set<string> {}
}
/** What answering with a picture needs. position is from 1. */
export interface PhotoInView { // models/photo-in-view.ts
  readonly found: FoundPhoto
  readonly groupName: string
  readonly position: number
  readonly maxBytes: number
}
export interface PostServices { // routes/post-services.ts
  albumReader: AlbumReader
  viewReader: PostsViewReader
  refresher: GroupRefresher
  posts: PostRepository
  preparedReader: PreparedPhotoReader
  preparedRepository: PreparedPhotoRepository
  logger: Logger
}
export class PostRoutes { constructor(services: PostServices) {} readonly routes: readonly PostingRoute[] } // routes/post-routes.ts
export class PhotoRoutes { constructor(services: PostServices) {} readonly routes: readonly PostingRoute[] } // routes/photo-routes.ts
export class PhotoFileName { // routes/photo-file-name.ts
  /** Such as 2026-12-lisbon-trams-1.jpg. Each character but a-z, A-Z, 0-9, - and _ becomes a hyphen. */
  static build(groupName: string, position: number): string {}
}
```

| Route                                       | Body         | Answer                                                                   | In          |
|---------------------------------------------|--------------|--------------------------------------------------------------------------|-------------|
| GET /api/albums                             | None         | AlbumSummary[]                                                           | PostRoutes  |
| GET /api/posts                              | None         | PostsView                                                                | PostRoutes  |
| PUT /api/album                              | { id, name } | PostsView, after GroupRefresher.choose and the clearing of unused files  | PostRoutes  |
| POST /api/refresh                           | None         | PostsView, after GroupRefresher.refresh and the clearing of unused files | PostRoutes  |
| PUT /api/posts/{id}/caption                 | { caption }  | 204                                                                      | PostRoutes  |
| PUT /api/posts/{id}/photos/{asset}/alt-text | { altText }  | 204                                                                      | PostRoutes  |
| GET /api/photos/{key}                       | None         | The JPEG. 404 when no photo in view has that key                         | PhotoRoutes |

The picture's answer carries `Content-Disposition: inline; filename="..."` with PhotoFileName.build, so a saved copy is easy to tell apart. Bun and Node both refuse a header with characters outside Latin-1, which a tag may hold. It may be cached for good, since its key names its content. The 404 says "This photo or group is no longer here. Reload the page."

## Wiring

PostingServerFactory.build (Posting) keeps its signature, and adds both route lists after ConnectionRoutes (Posting). The new parts are built in a class of their own:

```typescript
export class PostServicesFactory { // src/posting/wiring/post-services-factory.ts
  static build(parts: PostingParts, accounts: AccountRepository, limits: LimitsReader): PostServices {}
}
```

It also makes the one TagPattern (Posting, new), and gives it to all that need it.

| Argument                              | Comes from                                                                                                                  |
|---------------------------------------|-----------------------------------------------------------------------------------------------------------------------------|
| accounts                              | The AccountRepository that buildConnectionRoutes makes today. PostingServerFactory.build makes it now, and gives it to both |
| limits                                | The limits member of PostingServerFactory.buildClients, which PostingServerFactory.build now calls too                      |
| ImmichRequestSender's address and key | PostingConfig.immichUrl and immichApiKey (Posting), which nothing reads today                                               |
| The folder of PreparedPhotoRepository | state/posting/prepared, under PostingParts.repoRoot                                                                         |
| nowFn                                 | Date.now                                                                                                                    |
