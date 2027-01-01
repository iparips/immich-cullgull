---
created: 2026-12-29
updated: 2026-12-31
---

# Interfaces: Deliveries

New in src/posting/deliveries/. A delivery is one post on one platform. Migration 3 joins PostingSchema (Posting):

```sql
ALTER TABLE post ADD COLUMN late_photos INTEGER NOT NULL DEFAULT 0;
CREATE TABLE delivery (
  post_id INTEGER NOT NULL REFERENCES post(id), platform TEXT NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('publishing', 'published', 'failed', 'unknown')),
  idempotency_key TEXT NOT NULL, -- made once, and never changed
  failure TEXT, -- why an attempt last failed, kept for the history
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
  asset_id TEXT NOT NULL, alt_text TEXT NOT NULL,
  media_id TEXT NOT NULL, uploaded_at TEXT NOT NULL,
  PRIMARY KEY (attempt_id, position)
);
```

Upload, Attempt and Delivery are interfaces, since ESLint allows a constructor four parameters. No row in delivery means never sent, which the posting idea calls pending.

```typescript
export type DeliveryState = 'publishing' | 'published' | 'failed' | 'unknown' // models/delivery-state.ts
export interface Upload { // models/upload.ts
  readonly position: number
  readonly assetId: string
  readonly altText: string
  readonly mediaId: string
  readonly uploadedAt: string
}
export interface AttemptAccount { server: string; id: string; username: string } // models/attempt-account.ts
export interface Attempt { // models/attempt.ts
  readonly id: number
  readonly account: AttemptAccount
  readonly caption: string
  readonly photoCount: number
  readonly startedAt: string
  readonly createSentAt: string | null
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
  /** Posts that a refresh and typing must leave alone: any state but failed. */
  listLockedPostIds(): Set<number> {}
  /** Throws PostingRefusal unless the post has no state or has failed. */
  begin(postId: number, account: AttemptAccount, caption: string, photoCount: number): Delivery {}
  saveUpload(attemptId: number, upload: Upload): void {}
  /** Throws unless the post is publishing and this is its last attempt. */
  markCreateSent(postId: number, attemptId: number): void {}
  /** The attempt whose media the post holds is saved as the one that made it, or else attemptId. */
  markPublished(postId: number, attemptId: number, post: RemotePost): void {}
  markFailed(postId: number, attemptId: number, failure: string): void {}
  markUnknown(postId: number, attemptId: number, doubt: Doubt): void {}
  /** Every post still publishing becomes unknown. Returns the ID of every unknown post. */
  interruptAll(): number[] {}
}
```

- Each method is one transaction. The upsert of DeliveryRepository.begin (Posting, new) carries `WHERE delivery.state = 'failed'` and RETURNING, so no row back means another publish holds the post. Both SQLite clients were tried with it.
- published_at is RemotePost.createdAt (Posting, new), since a lost post may be found days later.
- DeliveryRepository.markPublished, markFailed and markUnknown change only a post that is publishing or unknown and whose last attempt is attemptId. Otherwise a slow look at the first attempt could mark a second one failed while it runs, and open the way to a third.
- DeliveryRepository.markFailed replaces the failure. Every move out of unknown clears the doubt, and the failure stays.
- DeliveryRepository.interruptAll gives the doubt "Cullgull stopped while publishing."

DeliveryRepository would pass 120 lines with its row reading, so that goes to DeliveryRows in delivery-rows.ts, private to the package.

## Changed: src/posting/groups

```typescript
export class PostRepository {
  /** Leaves the photos and text of the posts in lockedPostIds. Their tag's name and ID still follow Immich, and late_photos counts the photos they lack. */
  saveFound(groups: readonly FoundGroup[], lockedPostIds: ReadonlySet<number>): void {} // gains lockedPostIds
}
export interface GroupStores {
  deliveries: DeliveryRepository // new, from PostingServerFactory
}
```
