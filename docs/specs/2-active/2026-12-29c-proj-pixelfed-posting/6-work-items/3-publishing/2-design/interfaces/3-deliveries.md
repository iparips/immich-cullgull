---
created: 2026-12-29
updated: 2027-01-02
---

# Interfaces: Deliveries

New in src/posting/deliveries/. A delivery is one post on one platform. Its tables are a migration of their own in PostingSchema (Posting), the fifth:

```sql
CREATE TABLE delivery (
  post_id INTEGER NOT NULL REFERENCES post(id), platform TEXT NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('publishing', 'published', 'failed', 'unknown')),
  idempotency_key TEXT NOT NULL, -- made once, and never changed
  failure TEXT, -- only while failed
  doubt TEXT, check_after TEXT, -- only while unknown
  remote_id TEXT, link TEXT, published_at TEXT, published_attempt_id INTEGER,
  PRIMARY KEY (post_id, platform)
);
CREATE TABLE attempt (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id INTEGER NOT NULL, platform TEXT NOT NULL,
  server TEXT NOT NULL, account_id TEXT NOT NULL, username TEXT NOT NULL,
  caption TEXT NOT NULL, photo_count INTEGER NOT NULL,
  started_at TEXT NOT NULL, create_sent_at TEXT,
  FOREIGN KEY (post_id, platform) REFERENCES delivery (post_id, platform)
);
CREATE TABLE upload (
  attempt_id INTEGER NOT NULL REFERENCES attempt(id), position INTEGER NOT NULL,
  asset_id TEXT NOT NULL, is_edited INTEGER NOT NULL, alt_text TEXT NOT NULL,
  media_id TEXT NOT NULL, uploaded_at TEXT NOT NULL,
  PRIMARY KEY (attempt_id, position)
);
```

No row in delivery means never sent. The models are interfaces, since ESLint allows a constructor four parameters.

```typescript
export type DeliveryState = 'publishing' | 'published' | 'failed' | 'unknown' // models/delivery-state.ts
export interface NewUpload { // models/upload.ts
  /** In the post, from 1. */
  readonly position: number
  readonly assetId: string
  /** Whether the photo was edited in Immich when it was sent. */
  readonly isEdited: boolean
  readonly altText: string
  readonly mediaId: string
}
export interface Upload extends NewUpload { readonly uploadedAt: string }
export interface AttemptAccount { server: string; id: string; username: string } // models/attempt-account.ts
export interface Attempt { // models/attempt.ts
  readonly id: number
  readonly account: AttemptAccount
  readonly caption: string
  readonly photoCount: number
  readonly startedAt: string
  readonly createSentAt: string | null
  /** By position. */
  readonly uploads: readonly Upload[]
}
export interface Delivery { // models/delivery.ts
  readonly postId: number
  readonly state: DeliveryState
  readonly idempotencyKey: string
  readonly failure: string | null
  readonly doubt: Doubt | null
  /** Oldest first. Never empty. */
  readonly attempts: readonly Attempt[]
  readonly published: { link: string; at: string; attemptId: number } | null
}
/** Why a post is unknown, and the ISO time before which looking again cannot settle it. */
export interface Doubt { reason: string; checkAfter: string | null } // models/doubt.ts
export class AttemptFinder { // attempt-finder.ts
  /** The attempt that uploaded any of this media. Null when none did. */
  static findByMedia(delivery: Delivery, mediaIds: readonly string[]): Attempt | null {}
  static getLast(delivery: Delivery): Attempt {}
}
export class DeliveryRepository { // delivery-repository.ts
  constructor(database: SqlDatabase, nowFn: () => number) {}
  findDelivery(postId: number): Delivery | null {}
  listDeliveries(): Delivery[] {}
  /** While publishing, unknown or published, when nothing of the post may change. */
  isLocked(postId: number): boolean {}
  /** Throws PostingRefusal unless the post has no state or has failed. */
  begin(postId: number, account: AttemptAccount, caption: string, photoCount: number): Delivery {}
  saveUpload(attemptId: number, upload: NewUpload): void {}
  /** Throws unless the post is publishing and this is its last attempt. */
  markCreateSent(postId: number, attemptId: number): void {}
  /** The attempt whose media the post holds is saved as the one that made it, or else attemptId, as when its mediaIds are null. */
  markPublished(postId: number, attemptId: number, post: RemotePost): void {}
  markFailed(postId: number, attemptId: number, failure: string): void {}
  markUnknown(postId: number, attemptId: number, doubt: Doubt): void {}
  /** Every post still publishing becomes unknown. Returns the ID of every unknown post. */
  interruptAll(): number[] {}
}
```

- Each method that writes is one transaction, and returns once it is committed.
- The upsert of DeliveryRepository.begin (Posting, new) carries `WHERE delivery.state = 'failed'` and RETURNING, so no row back means another publish holds the post. bun:sqlite 1.3 and node:sqlite both answer so.
- published_at is RemotePost.createdAt (Posting, new), since a lost post may be found days later. It is the time of saving when that is null.
- DeliveryRepository.markPublished, DeliveryRepository.markFailed and DeliveryRepository.markUnknown change only a post that is publishing or unknown and whose last attempt is attemptId. Otherwise a slow look at the first attempt could mark a second one failed while it runs, and open the way to a third.
- Every move clears the failure and the doubt of the state before.
- DeliveryRepository.interruptAll gives the doubt "Cullgull stopped while publishing."
- DeliveryRepository.listDeliveries reads each table once, since the page asks for it every second while a post is publishing.

Row reading goes to DeliveryRows in delivery-rows.ts, private to the package, to keep DeliveryRepository within 120 lines.

This package imports nothing of src/posting/groups, which [imports it](8-with-ungrouped.md).
