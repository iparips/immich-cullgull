---
created: 2026-12-29
updated: 2027-01-02
---

# Interfaces: Publishing

New in src/posting/publishing/.

```typescript
export class ContentPhoto { // models/content-photo.ts
  constructor(readonly assetId: string, readonly altText: string, readonly preparedKey: string) {}
}
/** What goes to Pixelfed: the caption, and the photos that go, in order. */
export class PostContent { // models/post-content.ts
  constructor(readonly caption: string, readonly photos: readonly ContentPhoto[]) {}
  /** Without the photos past the server's limit. */
  static buildFrom(group: GroupView, limits: ServerLimits): PostContent {}
  /** The same pictures in the same order, whatever the text. */
  hasPhotosOf(other: PostContent): boolean {}
  isSameAs(other: PostContent): boolean {}
}
/** What was on the screen when the user confirmed. host is such as pixelfed.example. */
export class ConfirmedPost { // models/confirmed-post.ts
  constructor(readonly username: string, readonly host: string, readonly content: PostContent) {}
}
export class PublishPlan { // models/publish-plan.ts
  constructor(
    readonly postId: number,
    readonly content: PostContent,
    readonly account: PixelfedAccount,
    readonly session: PixelfedSession,
  ) {}
}
export class PublishGuard { // publish-guard.ts
  constructor(viewReader: PostsViewReader, accounts: AccountRepository, nowFn: () => number) {}
  /** Throws PostingRefusal when it is no group, or is publishing or unknown. */
  readContent(postId: number): PostContent {}
  /** Reads the group before its first await. Throws PostingRefusal with the first reason not to publish. */
  check(postId: number): Promise<PublishPlan> {}
  /** Throws PostingRefusal when the group or the account is no longer the plan's. */
  refuseChanged(plan: PublishPlan): void {}
}
export class PreparedFile { // models/prepared-file.ts
  constructor(readonly photo: ContentPhoto, readonly upload: UploadFile) {}
}
export class PreparedFileReader { // prepared-file-reader.ts
  constructor(viewReader: PostsViewReader, preparedReader: PreparedPhotoReader) {}
  /** In order. Throws PostingRefusal when a photo is no longer in view, or what PreparedPhotoReader.read throws. */
  readFiles(content: PostContent): Promise<PreparedFile[]> {}
}
export class PublishJob { // models/publish-job.ts
  constructor(
    readonly delivery: Delivery,
    readonly session: PixelfedSession,
    readonly files: readonly PreparedFile[],
  ) {}
}
export interface PublishClients { // attempt-runner.ts
  accounts: AccountReader
  uploader: MediaUploader
  creator: PostCreator
}
export class AttemptRunner {
  constructor(clients: PublishClients, deliveries: DeliveryRepository, logger: PublishingLogger) {}
  /** Runs the delivery's last attempt. Never throws. Leaves the post published, failed or unknown. */
  run(job: PublishJob): Promise<void> {}
}
export class FailureMessages { // failure-messages.ts, static
  /** Such as pixelfed.example said: Daily limit reached. Without the server's words, the error's own message. */
  static describe(error: unknown, server: string): string {}
  /** Such as Photo 2 was not sent. pixelfed.example answered 500. */
  static describePhoto(position: number, error: unknown, server: string): string {}
}
export interface PublishSteps { // post-publisher.ts
  guard: PublishGuard
  files: PreparedFileReader
  runner: AttemptRunner
  checker: UnknownPostChecker
}
export class PostPublisher {
  constructor(steps: PublishSteps, deliveries: DeliveryRepository) {}
  /** The group as the database holds it. Resolves once the attempt is saved, before anything is sent. Throws PostingRefusal or ImmichError. */
  publish(postId: number): Promise<PublishStarted> {}
}
export class PublishStarted { // models/publish-started.ts
  /** Settles when the attempt, and any look after it, is over. Never rejects. */
  constructor(readonly finished: Promise<void>) {}
}
export class ConfirmedPostPublisher { // confirmed-post-publisher.ts
  constructor(guard: PublishGuard, posts: PostRepository, accounts: AccountRepository, publisher: PostPublisher) {}
  /** Saves the texts that were confirmed, then publishes. Throws as PostPublisher.publish does. */
  publish(postId: number, confirmed: ConfirmedPost): Promise<PublishStarted> {}
}
```

- PostPublisher.publish (Posting, new) calls PublishGuard.refuseChanged and DeliveryRepository.begin (Posting, new) with no await between them. So nothing can change the group after the last look at it.
- ConfirmedPostPublisher.publish (Posting, new) has no await between reading the group and PublishGuard.check reading it again. So what is published is what was confirmed, or nothing.
- The route ignores PublishStarted.finished (Posting, new), and tests await it.
- The name of an uploaded file is photo-{position}.jpg.

When the token turns out to belong to another account, the attempt fails before any upload with "{host} says this access is for another account. Connect yours again."

For an error that is neither PixelfedError nor PostingRefusal, FailureMessages.describe (Posting, new) says "Something went wrong. The server log names the error." An error AttemptRunner.run did not expect, such as a full disk, becomes failed before the final request was sent and unknown after. If that cannot be saved either, the post stays publishing, and the next start makes it unknown.

## What Is Refused

| Case                                         | Message                                                                          |
|----------------------------------------------|----------------------------------------------------------------------------------|
| No such group                                | PostingRefusal.notHere (Posting), as for saving its text                         |
| Publishing or unknown                        | This post can no longer be changed here.                                         |
| Other photos, or another order               | The photos have changed since this page showed them. Check them, then publish again. |
| Another account than the one confirmed       | Another account is connected now. Reload the page, then publish again.           |
| A problem of PostChecker.findProblems        | The first problem's own message                                                  |
| Access expired or unreadable, or no account  | Connect your Pixelfed account again, then publish.                               |
| The group or the account changed meanwhile   | This group changed while its photos were being prepared. Check it, then publish again. |
