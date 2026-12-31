---
created: 2026-12-29
updated: 2026-12-31
---

# Interfaces: Wire, Server and Page

## Wire

src/posting/wire/models/posts-view.ts

```typescript
export interface GroupPhotoView {
  assetId: string
  fileName: string
  isVideo: boolean
  otherTags: readonly string[]
  altText: string
  /** Null for a video. */
  preparedKey: string | null
}
export interface GroupView {
  postId: number
  /** The tag without cullgull/, such as 2026-12/lisbon-trams. */
  name: string
  caption: string
  photos: readonly GroupPhotoView[]
}
export interface PostsView {
  album: NamedAlbum | null
  readAt: string | null
  /** Null until an account has been connected. */
  limits: ServerLimits | null
  groups: readonly GroupView[]
  strayTags: readonly { tagName: string; photoCount: number }[]
  /** Set by a refresh that could not read the server's limits. */
  limitsWarning: string | null
}
```

## Server

PostsViewReader (Posting, new) has a package of its own, src/posting/posts-view/, since publishing will read it too. The rest is in src/posting/server/.

```typescript
export class PostsViewReader { // posts-view-reader.ts
  constructor(accounts: AccountRepository, choices: AlbumChoiceRepository, posts: PostRepository) {}
  /** No groups without limits. */
  read(limitsWarning?: string | null): PostsView {}
  /** The keys of every photo in view. */
  listKeys(): Set<string> {}
}
export interface PostServices { // routes/post-services.ts
  albumReader: AlbumReader
  viewReader: PostsViewReader
  refresher: GroupRefresher
  posts: PostRepository
  accounts: AccountRepository
  preparedReader: PreparedPhotoReader
  preparedRepository: PreparedPhotoRepository
  logger: Logger
}
export class PostRoutes { constructor(services: PostServices) {} readonly routes: readonly PostingRoute[] } // routes/post-routes.ts
export class PhotoRoutes { constructor(services: PostServices) {} readonly routes: readonly PostingRoute[] } // routes/photo-routes.ts
```

| Route                                       | Body         | Answer                                                                   |
|---------------------------------------------|--------------|--------------------------------------------------------------------------|
| GET /api/albums                             | None         | AlbumSummary[]                                                           |
| GET /api/posts                              | None         | PostsView                                                                |
| PUT /api/album                              | { id, name } | PostsView, after GroupRefresher.choose                                   |
| POST /api/refresh                           | None         | PostsView, after GroupRefresher.refresh and the clearing of unused files |
| PUT /api/posts/{id}/caption                 | { caption }  | 204                                                                      |
| PUT /api/posts/{id}/photos/{asset}/alt-text | { altText }  | 204                                                                      |
| GET /api/photos/{key}                       | None         | The JPEG. 404 when no photo in view has that key                         |

```typescript
export class PhotoFileName { // routes/photo-file-name.ts
  /** Such as 2026-12-lisbon-trams-1.jpg. Each character but a-z, A-Z, 0-9, - and _ becomes a hyphen. */
  static build(groupName: string, position: number): string {}
}
```

The picture's answer carries `Content-Disposition: inline; filename="..."` with that name, so a saved copy is easy to tell apart. Bun and Node both refuse a header with characters outside Latin-1, which a tag may hold. It may be cached for good, since its key names its content.

PostingServerFactory.build (Posting) keeps its signature. It builds these from the parts it has, and adds both route lists after ConnectionRoutes (Posting).

## Page

```typescript
export class PostsApi { // new methods
  listAlbums(): Promise<AlbumSummary[]> {}
  readPosts(): Promise<PostsView> {}
  chooseAlbum(album: NamedAlbum): Promise<PostsView> {}
  refresh(): Promise<PostsView> {}
  saveCaption(postId: number, caption: string): Promise<void> {}
  saveAltText(postId: number, assetId: string, altText: string): Promise<void> {}
  static getPhotoUrl(preparedKey: string): string {}
  /** Asks for the picture again, and gives the server's message. Null when it now answers. */
  readPhotoFailure(preparedKey: string): Promise<string | null> {}
}
```

Both save methods set keepalive, so that a save started as the page closes still arrives. Under src/posting/page/:

- hooks/use-posts.ts: usePosts(api) holds the PostsView (Posting, new), the group shown, and a failure.
- hooks/use-albums.ts: useAlbums(api) reads the album list once, when the page opens, and holds its own failure. The saved groups show without it.
- hooks/use-photo-failure.ts: usePhotoFailure(api, key) gives { failure, reportError }. PhotoCard calls reportError when its picture does not load, since a browser gives no reason.
- hooks/use-saved-text.ts: useSavedText(text, saveFn) gives { text, setText, saveState }, and saves as [2-photos-and-text.md](../2-photos-and-text.md#captions-and-alt-text) says.
- views/album-bar.tsx, group-list.tsx, group-view.tsx, caption-box.tsx and photo-card.tsx: AlbumBar, GroupList, GroupPanel, CaptionBox and PhotoCard. App shows them under the ConnectionPanel.
