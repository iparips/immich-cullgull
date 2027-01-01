---
created: 2026-12-29
updated: 2027-01-01
---

# Interfaces: Groups

src/posting/groups/. Migration 2 joins PostingSchema (Posting), whose MIGRATIONS holds one today:

```sql
CREATE TABLE album_choice (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  album_id TEXT NOT NULL, album_name TEXT NOT NULL, read_at TEXT NOT NULL,
  stray_tags TEXT NOT NULL
);
CREATE TABLE post (
  id INTEGER PRIMARY KEY,
  tag_name TEXT NOT NULL UNIQUE, tag_id TEXT UNIQUE, caption TEXT NOT NULL DEFAULT '',
  video_count INTEGER NOT NULL DEFAULT 0 -- in the album at the last refresh
);
CREATE TABLE photo (
  post_id INTEGER NOT NULL REFERENCES post(id), asset_id TEXT NOT NULL,
  position INTEGER, -- from 1, or NULL when the last refresh did not find it in the group
  file_name TEXT NOT NULL, is_edited INTEGER NOT NULL,
  picture_version TEXT NOT NULL, camera TEXT NOT NULL, other_tags TEXT NOT NULL,
  alt_text TEXT NOT NULL DEFAULT '', PRIMARY KEY (post_id, asset_id)
);
```

- camera, other_tags and stray_tags hold JSON.
- Groups whose name is known are written first, so a renamed tag never takes a post from a tag that now has its name.
- When a found tag's name matches one post and its ID another, the first takes the ID and the second's becomes NULL.
- A photo that leaves a group keeps its row, so its alt text is there if it returns.
- No post is ever deleted, so no ID is used twice.
- tag_name is the full tag, so a change of the pattern later loses nothing.
- Later features add columns and tables of their own, each in its own migration, such as the plain title that Ungrouped keeps.

```typescript
export class PostPhoto { // models/post-photo.ts
  constructor(readonly found: FoundPhoto, readonly altText: string) {}
}
/** An interface, since ESLint allows a constructor four parameters. */
export interface Post { // models/post.ts
  readonly id: number
  readonly tagName: string
  readonly caption: string
  readonly photos: readonly PostPhoto[]
  readonly videoCount: number
}
export class AlbumChoice { // models/album-choice.ts
  constructor(
    readonly album: NamedAlbum,
    /** An ISO time. */
    readonly readAt: string,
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
  /** Those with a photo or a video in the album, by tag name. */
  listPosts(): Post[] {}
  /** Null for an ID never given. */
  findPost(postId: number): Post | null {}
  /** All in one transaction. Text the user typed stays. */
  saveFound(groups: readonly FoundGroup[]): void {}
  /** Throws PostingRefusal when there is no such post. */
  saveCaption(postId: number, caption: string): void {}
  /** Throws PostingRefusal when the post has no such photo. */
  saveAltText(postId: number, assetId: string, altText: string): void {}
}
/** One object, so that Publishing can add to it. */
export interface GroupStores { // group-refresher.ts
  posts: PostRepository
  choices: AlbumChoiceRepository
}
export class GroupRefresher { // group-refresher.ts
  constructor(
    private readonly reader: GroupReader,
    private readonly limits: LimitsRefresher,
    private readonly stores: GroupStores,
    private readonly nowFn: () => number,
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

PostRepository (Posting, new) would pass 120 lines with its writing of what was found, so that goes to FoundGroupWriter in found-group-writer.ts, private to the package. SqlTransaction (Posting) is not exported by src/posting/store/index.ts yet, and this adds it there.

src/posting/accounts/ gains:

```typescript
export class LimitsRefresher { // limits-refresher.ts
  constructor(accounts: AccountRepository, limitsReader: LimitsReader) {}
  /** The error when the server did not give them, which leaves the saved ones. Null otherwise, and with no account. */
  refresh(): Promise<PixelfedError | null> {}
}
export class AccountRepository {
  /** Changes nothing else of the account, its sealed token included. */
  saveLimits(limits: ServerLimits): void {} // new
}
```

src/posting/accounts/index.ts exports LimitsRefresher too.
