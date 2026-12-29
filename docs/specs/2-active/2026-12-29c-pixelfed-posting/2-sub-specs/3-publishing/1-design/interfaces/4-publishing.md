---
created: 2026-12-29
updated: 2026-12-29
---

# Interfaces: Publishing

New in src/posting/publishing/.

```typescript
export class ConfirmedPhoto { // models/confirmed-photo.ts
  constructor(readonly assetId: string, readonly altText: string, readonly preparedKey: string) {}
}
/** What was on the screen when the user confirmed. */
export class ConfirmedPost { // models/confirmed-post.ts
  constructor(readonly caption: string, readonly photos: readonly ConfirmedPhoto[]) {}
}
export class PublishGuard { // publish-guard.ts
  constructor(
    viewReader: PostsViewReader,
    statusReader: AccountStatusReader,
  ) {}
  /** The photos that will go, in order. Throws PostingRefusal with the first reason not to publish. */
  check(postId: number, confirmed: ConfirmedPost): Promise<GroupPhotoView[]> {}
}
export class PublishJob { // models/publish-job.ts
  constructor(
    readonly delivery: Delivery,
    readonly attempt: Attempt,
    readonly session: PixelfedSession,
    readonly files: readonly PreparedFile[],
  ) {}
}
export class PreparedFile { // models/prepared-file.ts
  constructor(readonly assetId: string, readonly file: UploadFile) {}
}
export interface PublishClients { // attempt-runner.ts
  accounts: AccountReader
  uploader: MediaUploader
  creator: PostCreator
}
export class AttemptRunner {
  constructor(clients: PublishClients, deliveries: DeliveryRepository, logger: PublishingLogger, nowFn: () => number) {}
  /** Never throws. Leaves the post published, failed or unknown. */
  run(job: PublishJob): Promise<void> {}
}
export interface PublishStores { // post-publisher.ts
  posts: PostRepository
  deliveries: DeliveryRepository
  accounts: AccountRepository
  photos: PreparedPhotoReader
}
export class PostPublisher {
  constructor(
    guard: PublishGuard,
    stores: PublishStores,
    runner: AttemptRunner,
    checker: UnknownPostChecker,
  ) {}
  /** Resolves once the attempt is saved, before anything is sent. Throws PostingRefusal or ImmichError. */
  publish(postId: number, confirmed: ConfirmedPost): Promise<PublishStarted> {}
}
export class PublishStarted { // models/publish-started.ts
  /** Settles when the attempt, and any look after it, is over. Never rejects. */
  constructor(readonly finished: Promise<void>) {}
}
```

PostPublisher.publish (Posting, new) checks, then reads every file into memory. Next it refuses a post in DeliveryRepository.listLockedPostIds (Posting, new), saves the texts and begins the delivery, with no await between the three. A second tab therefore cannot change the text of a post under way. Then it starts AttemptRunner.run (Posting, new) without waiting for it. When the post ends unknown, it runs UnknownPostChecker.check (Posting, new). The route ignores PublishStarted.finished (Posting, new), and tests await it.

An error AttemptRunner.run did not expect, such as a full disk, becomes failed before the final request was sent and unknown after. If that cannot be saved either, the post stays publishing, and the next start makes it unknown.

PublishGuard (Posting, new) compares the asset IDs and keys of the whole group, in order. Any difference gives "The photos have changed since this page showed them. Check them, then publish again."
