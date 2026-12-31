---
created: 2026-12-29
updated: 2026-12-31
---

# Interfaces: Groups

src/posting/groups/. Migration 2 joins PostingSchema (Posting):

```sql
CREATE TABLE album_choice (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  album_id TEXT NOT NULL, album_name TEXT NOT NULL, read_at TEXT,
  stray_tags TEXT NOT NULL
);
CREATE TABLE post (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tag_name TEXT NOT NULL UNIQUE, tag_id TEXT UNIQUE, caption TEXT NOT NULL DEFAULT ''
);
CREATE TABLE photo (
  post_id INTEGER NOT NULL REFERENCES post(id), asset_id TEXT NOT NULL,
  position INTEGER, -- from 1, or NULL when the last refresh did not find it in the group
  file_name TEXT NOT NULL, is_video INTEGER NOT NULL, is_edited INTEGER NOT NULL,
  picture_version TEXT NOT NULL, camera TEXT NOT NULL, other_tags TEXT NOT NULL,
  alt_text TEXT NOT NULL DEFAULT '', PRIMARY KEY (post_id, asset_id)
);
```

camera, other_tags and stray_tags hold JSON. When a found tag's name matches one post and its ID another, the first takes the ID and the second's becomes NULL. A photo that leaves a group keeps its row, so its alt text is there if it returns.

```typescript
export class PostPhoto { // models/post-photo.ts
  constructor(readonly found: FoundPhoto, readonly altText: string) {}
}
export class Post { // models/post.ts
  constructor(
    readonly id: number,
    readonly tagName: string,
    readonly caption: string,
    readonly photos: readonly PostPhoto[],
  ) {}
}
export class AlbumChoice { // models/album-choice.ts
  constructor(
    readonly albumId: string,
    readonly albumName: string,
    readonly readAt: string | null,
    readonly strayTags: readonly StrayTag[],
  ) {}
}
export class AlbumChoiceRepository { // album-choice-repository.ts
  constructor(private readonly database: SqlDatabase) {}
  find(): AlbumChoice | null {}
  save(choice: AlbumChoice): void {}
}
export class PostRepository { // post-repository.ts
  constructor(private readonly database: SqlDatabase) {}
  /** Those with a photo in the album, by tag name. */
  listPosts(): Post[] {}
  findPost(postId: number): Post | null {}
  /** All in one transaction. Text the user typed stays. */
  saveFound(groups: readonly FoundGroup[]): void {}
  saveCaption(postId: number, caption: string): void {}
  saveAltText(postId: number, assetId: string, altText: string): void {}
}
export interface GroupStores { // group-refresher.ts
  posts: PostRepository
  choices: AlbumChoiceRepository
}
export class GroupRefresher { // group-refresher.ts
  constructor(
    private readonly reader: GroupReader,
    private readonly limits: LimitsRefresher,
    private readonly stores: GroupStores,
  ) {}
  /** Chooses the album, once Immich has been read. */
  choose(album: NamedAlbum): Promise<RefreshOutcome> {}
  /** Throws PostingRefusal when no album is chosen. */
  refresh(): Promise<RefreshOutcome> {}
}
export class RefreshOutcome { // models/refresh-outcome.ts
  constructor(readonly groupCount: number, readonly photoCount: number, readonly limitsError: PixelfedError | null) {}
}
```

src/posting/accounts/ gains:

```typescript
export class LimitsRefresher { // limits-refresher.ts
  constructor(accounts: AccountRepository, limitsReader: LimitsReader) {}
  /** The error when the server did not give them, which leaves the saved ones. Null otherwise, and with no account. */
  refresh(): Promise<PixelfedError | null> {}
}
export class AccountRepository {
  saveLimits(limits: ServerLimits): void {} // new
}
```
