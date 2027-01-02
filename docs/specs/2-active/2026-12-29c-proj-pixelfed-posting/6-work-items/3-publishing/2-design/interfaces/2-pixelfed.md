---
created: 2026-12-29
updated: 2027-01-02
---

# Interfaces: Pixelfed Client

New in src/posting/pixelfed/posts/, over PixelfedRequestSender (Posting). The folder above holds nine classes, and a package holds ten. Its index exports the four services, and src/posting/pixelfed/index.ts exports them on, since the lint rule lets no other package import a folder inside one. Models are imported by path.

```typescript
export class RemotePost { // models/remote-post.ts
  constructor(
    readonly id: string,
    /** The server's own address when the JSON has no http or https link. */
    readonly url: string,
    /** An ISO time. Null when the JSON has none that can be read. */
    readonly createdAt: string | null,
    /** Null when the JSON has no list of photos that all have an ID. */
    readonly mediaIds: readonly string[] | null,
  ) {}
  /** Null when the JSON has no ID. */
  static read(json: unknown, server: string): RemotePost | null {}
}
export class MediaUploader { // media-uploader.ts
  constructor(private readonly sender: PixelfedRequestSender) {}
  /** The media ID. Waits up to 120 seconds. Throws PixelfedError when the answer has none. */
  upload(session: PixelfedSession, file: UploadFile): Promise<string> {}
}
export class UploadFile { // models/upload-file.ts
  /** name is photo-{position}.jpg. The camera's own file name can hold a date, so it is never sent. */
  constructor(readonly name: string, readonly bytes: Buffer, readonly altText: string) {}
}

export class PostCreated { // models/create-outcome.ts holds the union
  readonly kind = 'created' as const
  constructor(readonly post: RemotePost) {}
}
export class PostRefused {
  readonly kind = 'refused' as const
  constructor(readonly error: PixelfedError) {}
}
/** The post may exist. */
export class AnswerLost {
  readonly kind = 'lost' as const
  /** Such as "no answer", "status 502" or "no post in the answer". */
  constructor(readonly cause: string) {}
}
export type CreateOutcome = PostCreated | PostRefused | AnswerLost

export class NewPost { // models/new-post.ts
  constructor(readonly caption: string, readonly mediaIds: readonly string[], readonly idempotencyKey: string) {}
}
export class PostCreator { // post-creator.ts
  constructor(private readonly sender: PixelfedRequestSender) {}
  /** Never throws. Sends once, waits up to 90 seconds, and never repeats. */
  create(session: PixelfedSession, post: NewPost): Promise<CreateOutcome> {}
}
export class RecentPostReader { // recent-post-reader.ts
  constructor(private readonly sender: PixelfedRequestSender) {}
  /** Up to 40, newest first, older than beforeId when given. Throws PixelfedError when the answer is no list, or a post in it has no ID or null for its mediaIds. */
  readPage(session: PixelfedSession, accountId: string, beforeId: string | null): Promise<RemotePost[]> {}
}
export class UploadChecker { // upload-checker.ts
  constructor(private readonly sender: PixelfedRequestSender) {}
  /** False on 404: a post has it, or Pixelfed deleted it. Throws on any other refusal, and on a 2xx answer that holds no ID. */
  isUnused(session: PixelfedSession, mediaId: string): Promise<boolean> {}
}
```

Each class of the union sits in its own file under models/, since a file holds one class. create-outcome.ts joins them.

| Request                            | Sends                                                                       |
|------------------------------------|-----------------------------------------------------------------------------|
| POST /api/v2/media                 | A form: file, as image/jpeg, and description when the alt text is not blank |
| POST /api/v1/statuses              | JSON: status, media_ids and visibility "public". Header Idempotency-Key     |
| GET /api/v1/accounts/{id}/statuses | limit 40, and max_id for a later page                                       |
| GET /api/v1/media/{id}             | Nothing more                                                                |

A media attachment in a post carries its ID as text, as an upload's answer does. RemoteId.read (Posting, new) turns either kind to text before comparing.

UploadChecker.isUnused (Posting, new) asks for an ID too, since Pixelfed answers an empty list with 200 when it does not know the account. Taking that for an upload still unused could call a lost post absent.
