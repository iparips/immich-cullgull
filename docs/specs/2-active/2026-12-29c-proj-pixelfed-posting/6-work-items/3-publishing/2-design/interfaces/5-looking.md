---
created: 2026-12-29
updated: 2027-01-02
---

# Interfaces: Looking for a Lost Post

Also in src/posting/publishing/.

```typescript
export class PostFound { // models/look-outcome.ts joins the three
  readonly kind = 'found' as const
  constructor(readonly post: RemotePost) {}
}
export class PostAbsent {
  readonly kind = 'absent' as const
}
export class LookUnsure {
  readonly kind = 'unsure' as const
  constructor(readonly doubt: Doubt, readonly cause: string | null) {}
}
export type LookOutcome = PostFound | PostAbsent | LookUnsure

export class LostPostFinder { // lost-post-finder.ts
  constructor(posts: RecentPostReader, uploads: UploadChecker, nowFn: () => number) {}
  /** Never throws. session belongs to the last attempt's account. */
  find(delivery: Delivery, session: PixelfedSession): Promise<LookOutcome> {}
}
export class UnknownPostChecker { // unknown-post-checker.ts
  constructor(
    deliveries: DeliveryRepository,
    accounts: AccountRepository,
    finder: LostPostFinder,
    logger: PublishingLogger,
  ) {}
  /** Looks, and saves what it found. Throws PostingRefusal when the post is not unknown. */
  check(postId: number): Promise<void> {}
  /** For the start: DeliveryRepository.interruptAll, then a check of each in turn. Logs an error, and never throws. */
  recover(): Promise<void> {}
}
export class PublishingLogger { // publishing-logger.ts
  constructor(private readonly logger: Logger) {}
  logBegun(delivery: Delivery): void {}
  logPublished(postId: number, remoteId: string): void {}
  /** cause is a status, "no answer", or the name of an unexpected error. */
  logFailed(postId: number, step: PublishStep, cause: string): void {}
  logUnknown(postId: number, cause: string): void {}
  logLook(postId: number, outcome: LookOutcome): void {}
}
export type PublishStep = 'prepare' | 'verify' | 'upload' | 'create'
```

- UnknownPostChecker.check (Posting, new) opens the session first. It then compares the stored account's server and ID, and the session's server, with the last attempt's, before it asks LostPostFinder.find (Posting, new). An account replaced meanwhile could otherwise make a post look absent.
- UnknownPostChecker.check refuses a post that is not unknown with "This post is settled already. Reload the page."
- UnknownPostChecker.recover calls DeliveryRepository.interruptAll (Posting, new) before its first await.
- LOOK_WAIT_MS is 10 minutes, UPLOAD_PROOF_MS 110 minutes, CLOCK_MARGIN_MS one day and MAX_PAGES 25, all constants in lost-post-finder.ts.

## Logging

| Priority | Point                       | Level | Message shape                                                              |
|----------|-----------------------------|-------|----------------------------------------------------------------------------|
| 1        | PublishingLogger, unknown   | ERROR | Post unknown: post {id}, {cause}                                           |
| 1        | PublishingLogger, failed    | ERROR | Publish failed: post {id}, at {prepare, verify, upload or create}, {cause} |
| 1        | PublishingLogger, look      | WARN  | Looked for post {id}: {found, absent or not sure}, {cause}                 |
| 2        | PublishingLogger, published | INFO  | Published: post {id}, Pixelfed post {remote ID}                            |
| 3        | PublishingLogger, begun     | INFO  | Publishing: post {id}, attempt {attempt ID}, {n} photos                    |

PostingServer (Posting) still logs each refusal, as it does for every route. Post IDs are the database's own. A cause is a status, "no answer", or the name of an unexpected error, such as a full disk's.
